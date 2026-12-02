<?php
if ( ! defined( 'ABSPATH' ) ) exit;

// Zapier is not a connection with a form integration: the SurveyJS Forms app in Zapier signs in with an API key of
// this site, subscribes a Zap to a form through the REST API (REST hooks) and gets each entry of that form posted to
// the Zap's URL through the delivery queue.
class SurveyJS_Zapier {

    const API_NAMESPACE = 'surveyjs/v1';
    const KEYS_OPTION = 'surveyjs_api_keys';
    const HOOKS_OPTION = 'surveyjs_api_hooks';
    const KEY_HEADER = 'x-surveyjs-key';
    const KEY_PREFIX = 'sjs_';
    const KEY_LENGTH = 40;
    const NEW_KEY_TRANSIENT = 'surveyjs_api_new_key_';
    const MAX_KEYS = 20;
    const MAX_HOOKS = 200;
    const MAX_ENTRIES = 25;
    const TOUCH_INTERVAL = 5 * MINUTE_IN_SECONDS;
    const HOOK_HOSTS = array( 'hooks.zapier.com' );
    const ANCHOR = 'sjs-service-zapier';
    const QUEUE_TYPE = 'zapier';
    const ZAPIER_URL = 'https://zapier.com/app/zaps';

    private static $key_id = '';

    public static function init() {
        add_action( 'rest_api_init', array( __CLASS__, 'register_routes' ) );
        add_action( 'wp_surveyjs_save_result', array( __CLASS__, 'dispatch' ), 10, 4 );
        add_action( 'admin_post_surveyjs_api_key_create', array( __CLASS__, 'handle_create_key' ) );
        add_action( 'admin_post_surveyjs_api_key_revoke', array( __CLASS__, 'handle_revoke_key' ) );
        add_action( 'admin_post_surveyjs_api_hook_delete', array( __CLASS__, 'handle_delete_hook' ) );
        add_filter( 'surveyjs_ai_secret_values', array( __CLASS__, 'secret_values' ) );
    }

    public static function keys() {
        $keys = get_option( self::KEYS_OPTION, array() );
        return is_array( $keys ) ? array_filter( $keys, 'is_array' ) : array();
    }

    public static function hooks() {
        $hooks = get_option( self::HOOKS_OPTION, array() );
        return is_array( $hooks ) ? array_filter( $hooks, 'is_array' ) : array();
    }

    private static function save_keys( $keys ) {
        update_option( self::KEYS_OPTION, $keys, false );
    }

    private static function save_hooks( $hooks ) {
        update_option( self::HOOKS_OPTION, $hooks, false );
    }

    // Only a hash is stored: the key is shown once, and new salts make every key stop working.
    private static function hash( $secret ) {
        return hash_hmac( 'sha256', (string) $secret, wp_salt( 'auth' ) );
    }

    private static function new_id( $taken, $prefix ) {
        do {
            $id = $prefix . strtolower( wp_generate_password( 10, false ) );
        } while ( isset( $taken[ $id ] ) );
        return $id;
    }

    public static function create_key( $label, $user_id ) {
        $keys = self::keys();
        if ( count( $keys ) >= self::MAX_KEYS ) {
            return new WP_Error( 'surveyjs_too_many_keys', __( 'Too many API keys. Revoke one you no longer use first.', 'surveyjs' ) );
        }
        $secret = self::KEY_PREFIX . wp_generate_password( self::KEY_LENGTH, false );
        $id = self::new_id( $keys, 'k' );
        $keys[ $id ] = array(
            'id'         => $id,
            'label'      => '' !== $label ? $label : __( 'Zapier', 'surveyjs' ),
            'hash'       => self::hash( $secret ),
            'hint'       => substr( $secret, -4 ),
            'created_at' => time(),
            'created_by' => (int) $user_id,
            'last_used'  => 0,
        );
        self::save_keys( $keys );
        return $secret;
    }

    // Entries are sent without the key, so the Zaps subscribed with a revoked key are removed too.
    public static function revoke_key( $id ) {
        $keys = self::keys();
        if ( ! isset( $keys[ $id ] ) ) {
            return false;
        }
        unset( $keys[ $id ] );
        self::save_keys( $keys );
        self::save_hooks( array_filter( self::hooks(), function ( $hook ) use ( $id ) {
            return ( $hook['key'] ?? '' ) !== $id;
        } ) );
        return true;
    }

    private static function key_for( $secret ) {
        if ( ! is_string( $secret ) || 0 !== strpos( $secret, self::KEY_PREFIX ) ) {
            return null;
        }
        $hash = self::hash( $secret );
        foreach ( self::keys() as $key ) {
            if ( hash_equals( (string) ( $key['hash'] ?? '' ), $hash ) ) {
                return $key;
            }
        }
        return null;
    }

    private static function key_works( $key ) {
        return is_array( $key ) && user_can( (int) ( $key['created_by'] ?? 0 ), SurveyJS_SurveyJS::CAPABILITY );
    }

    private static function touch( $key ) {
        if ( time() - (int) $key['last_used'] < self::TOUCH_INTERVAL ) {
            return;
        }
        $keys = self::keys();
        if ( isset( $keys[ $key['id'] ] ) ) {
            $keys[ $key['id'] ]['last_used'] = time();
            self::save_keys( $keys );
        }
    }

    // home_url() counts too: behind a proxy that ends TLS, is_ssl() is false on an HTTPS site.
    public static function https_ok() {
        $required = ! in_array( wp_get_environment_type(), array( 'local', 'development' ), true );
        if ( ! apply_filters( 'surveyjs_api_require_https', $required ) ) {
            return true;
        }
        return is_ssl() || 'https' === wp_parse_url( home_url(), PHP_URL_SCHEME );
    }

    public static function register_routes() {
        $auth = array( __CLASS__, 'authorize' );
        $form_id = array(
            'id' => array(
                'type'     => 'integer',
                'required' => true,
            ),
        );
        register_rest_route( self::API_NAMESPACE, '/me', array(
            'methods'             => WP_REST_Server::READABLE,
            'callback'            => array( __CLASS__, 'rest_me' ),
            'permission_callback' => $auth,
        ) );
        register_rest_route( self::API_NAMESPACE, '/forms', array(
            'methods'             => WP_REST_Server::READABLE,
            'callback'            => array( __CLASS__, 'rest_forms' ),
            'permission_callback' => $auth,
        ) );
        register_rest_route( self::API_NAMESPACE, '/forms/(?P<id>\d+)/fields', array(
            'methods'             => WP_REST_Server::READABLE,
            'callback'            => array( __CLASS__, 'rest_fields' ),
            'permission_callback' => $auth,
            'args'                => $form_id,
        ) );
        register_rest_route( self::API_NAMESPACE, '/forms/(?P<id>\d+)/entries', array(
            'methods'             => WP_REST_Server::READABLE,
            'callback'            => array( __CLASS__, 'rest_entries' ),
            'permission_callback' => $auth,
            'args'                => $form_id + array(
                'limit'           => array(
                    'type'    => 'integer',
                    'default' => 3,
                    'minimum' => 1,
                    'maximum' => self::MAX_ENTRIES,
                ),
                'sample_if_empty' => array(
                    'type'    => 'boolean',
                    'default' => false,
                ),
            ),
        ) );
        register_rest_route( self::API_NAMESPACE, '/hooks', array(
            'methods'             => WP_REST_Server::CREATABLE,
            'callback'            => array( __CLASS__, 'rest_subscribe' ),
            'permission_callback' => $auth,
            'args'                => array(
                'form_id'    => array(
                    'type'     => 'integer',
                    'required' => true,
                ),
                'target_url' => array(
                    'type'     => 'string',
                    'required' => true,
                ),
                'app'        => array(
                    'type'    => 'string',
                    'default' => 'zapier',
                ),
            ),
        ) );
        register_rest_route( self::API_NAMESPACE, '/hooks/(?P<id>[a-z0-9]+)', array(
            'methods'             => WP_REST_Server::DELETABLE,
            'callback'            => array( __CLASS__, 'rest_unsubscribe' ),
            'permission_callback' => $auth,
        ) );
    }

    public static function authorize( $request ) {
        if ( ! self::https_ok() ) {
            return new WP_Error( 'surveyjs_https_required', __( 'The SurveyJS API works only over HTTPS. Use the https:// address of the site.', 'surveyjs' ), array( 'status' => 403 ) );
        }
        $key = self::key_for( $request->get_header( self::KEY_HEADER ) );
        if ( ! self::key_works( $key ) ) {
            return new WP_Error( 'surveyjs_invalid_key', __( 'The API key is wrong or was revoked. Create a new key on SurveyJS Forms > Settings > Integrations in WordPress.', 'surveyjs' ), array( 'status' => 401 ) );
        }
        self::touch( $key );
        self::$key_id = $key['id'];
        wp_set_current_user( (int) $key['created_by'] );
        return true;
    }

    public static function rest_me() {
        $key = self::keys()[ self::$key_id ] ?? array();
        return rest_ensure_response( array(
            'site_name' => wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES ),
            'site_url'  => home_url( '/' ),
            'key_name'  => (string) ( $key['label'] ?? '' ),
        ) );
    }

    public static function rest_forms() {
        $forms = array();
        foreach ( SurveyJS_Forms::names() as $form ) {
            $forms[] = array(
                'id'   => (int) $form->id,
                'name' => SurveyJS_Integrations::plain( $form->name ),
            );
        }
        return rest_ensure_response( $forms );
    }

    private static function form_or_error( $id ) {
        $survey = SurveyJS_Forms::find( absint( $id ) );
        return $survey ? $survey : new WP_Error( 'surveyjs_form_not_found', __( 'The form was not found. It may have been deleted.', 'surveyjs' ), array( 'status' => 404 ) );
    }

    public static function rest_fields( $request ) {
        $survey = self::form_or_error( $request['id'] );
        if ( is_wp_error( $survey ) ) {
            return $survey;
        }
        $fields = array();
        foreach ( SurveyJS_Survey_Values::survey_questions( SurveyJS_Client::decode_survey_json( $survey->json ) ) as $question ) {
            $fields[] = array(
                'name'  => (string) $question['name'],
                'title' => SurveyJS_Integrations::plain( SurveyJS_Survey_Values::question_title( $question ) ),
                'type'  => (string) ( $question['type'] ?? '' ),
            );
        }
        return rest_ensure_response( $fields );
    }

    // Zapier shows these in the trigger test; a sample lets people set up a Zap before the form has an entry.
    public static function rest_entries( $request ) {
        $survey = self::form_or_error( $request['id'] );
        if ( is_wp_error( $survey ) ) {
            return $survey;
        }
        $settings = SurveyJS_Form_Settings::get( $survey );
        $items = array();
        foreach ( SurveyJS_Entries::query( $survey->id, array( 'limit' => (int) $request['limit'] ) ) as $entry ) {
            $snapshot = SurveyJS_Webhooks::snapshot( $survey, $settings, $entry->data, $entry->id, SurveyJS_Webhooks::EVENT, $entry->created_at );
            $items[] = self::item( $snapshot, (string) $entry->id );
        }
        if ( ! $items && $request['sample_if_empty'] ) {
            $snapshot = SurveyJS_Webhooks::snapshot( $survey, $settings, SurveyJS_Webhooks::sample_data( $survey ), 0, SurveyJS_Webhooks::TEST_EVENT );
            $items[] = array_merge( self::item( $snapshot, 'sample' ), array( 'is_sample' => true ) );
        }
        return rest_ensure_response( $items );
    }

    public static function rest_subscribe( $request ) {
        $survey = self::form_or_error( $request['form_id'] );
        if ( is_wp_error( $survey ) ) {
            return $survey;
        }
        $url = self::target_url( $request['target_url'] );
        if ( '' === $url ) {
            return new WP_Error( 'surveyjs_invalid_target_url', __( 'The target URL is not allowed.', 'surveyjs' ), array( 'status' => 400 ) );
        }
        $hooks = self::hooks();
        foreach ( $hooks as $hook ) {
            if ( (int) $hook['form'] === (int) $survey->id && $hook['url'] === $url ) {
                return new WP_REST_Response( self::public_hook( $hook ), 201 );
            }
        }
        if ( count( $hooks ) >= self::MAX_HOOKS ) {
            return new WP_Error( 'surveyjs_too_many_hooks', __( 'Too many Zaps are subscribed to this site. Remove the ones you no longer use on SurveyJS Forms > Settings > Integrations.', 'surveyjs' ), array( 'status' => 400 ) );
        }
        $id = self::new_id( $hooks, 'h' );
        $app = sanitize_key( (string) $request['app'] );
        $hooks[ $id ] = array(
            'id'         => $id,
            'form'       => (int) $survey->id,
            'url'        => $url,
            'app'        => '' !== $app ? $app : 'zapier',
            'key'        => self::$key_id,
            'created_at' => time(),
            'last_sent'  => 0,
            'last_ok'    => null,
            'last_error' => '',
        );
        self::save_hooks( $hooks );
        return new WP_REST_Response( self::public_hook( $hooks[ $id ] ), 201 );
    }

    public static function rest_unsubscribe( $request ) {
        $id = sanitize_key( (string) $request['id'] );
        if ( ! self::delete_hook( $id ) ) {
            return new WP_Error( 'surveyjs_hook_not_found', __( 'The subscription was not found. It may have been removed already.', 'surveyjs' ), array( 'status' => 404 ) );
        }
        return rest_ensure_response( array(
            'id'      => $id,
            'deleted' => true,
        ) );
    }

    private static function public_hook( $hook ) {
        return array(
            'id'      => $hook['id'],
            'form_id' => (int) $hook['form'],
        );
    }

    // Only Zapier's own host is accepted, so a stolen key cannot make the site post entries to any URL.
    private static function target_url( $url ) {
        $url = esc_url_raw( trim( is_scalar( $url ) ? (string) $url : '' ), array( 'https' ) );
        $host = strtolower( (string) wp_parse_url( $url, PHP_URL_HOST ) );
        $hosts = array_map( 'strtolower', (array) apply_filters( 'surveyjs_api_hook_hosts', self::HOOK_HOSTS ) );
        return '' !== $url && in_array( $host, $hosts, true ) ? $url : '';
    }

    private static function delete_hook( $id ) {
        $hooks = self::hooks();
        if ( ! isset( $hooks[ $id ] ) ) {
            return false;
        }
        unset( $hooks[ $id ] );
        self::save_hooks( $hooks );
        return true;
    }

    private static function item( $snapshot, $id ) {
        $answers = array();
        foreach ( (array) $snapshot['answers'] as $name => $text ) {
            $answers[ $name ] = SurveyJS_Integrations::plain( $text );
        }
        return apply_filters( 'surveyjs_api_entry', array(
            'id'           => $id,
            'entry_id'     => $snapshot['entry']['id'],
            'form_id'      => (int) $snapshot['form']['id'],
            'form_name'    => SurveyJS_Integrations::plain( $snapshot['form']['name'] ),
            'submitted_at' => $snapshot['entry']['submitted_at'],
            'entry_url'    => $snapshot['entry']['url'],
            'site_name'    => $snapshot['site']['name'],
            'site_url'     => $snapshot['site']['url'],
            'answers'      => $answers ? $answers : new stdClass(),
            'all_fields'   => SurveyJS_Integrations::all_fields_text( $snapshot ),
        ), $snapshot );
    }

    private static function hooks_for_form( $form_id ) {
        $keys = self::keys();
        return array_filter( self::hooks(), function ( $hook ) use ( $form_id, $keys ) {
            return (int) $hook['form'] === (int) $form_id && self::key_works( $keys[ $hook['key'] ?? '' ] ?? null );
        } );
    }

    public static function dispatch( $form_id, $json, $table = '', $entry_id = 0 ) {
        $hooks = self::hooks_for_form( (int) $form_id );
        $survey = $hooks ? SurveyJS_Forms::find( (int) $form_id ) : null;
        if ( ! $survey ) {
            return;
        }
        $data = json_decode( (string) $json, true );
        $snapshot = SurveyJS_Webhooks::snapshot( $survey, SurveyJS_Form_Settings::get( $survey ), is_array( $data ) ? $data : array(), (int) $entry_id, SurveyJS_Webhooks::EVENT );
        $body = wp_json_encode( self::item( $snapshot, $entry_id ? (string) $entry_id : SurveyJS_Delivery_Queue::delivery_id() ) );
        foreach ( $hooks as $hook ) {
            SurveyJS_Delivery_Queue::enqueue( self::QUEUE_TYPE, $survey->id, $hook['id'], (int) $entry_id, array( 'body' => $body ) );
        }
        SurveyJS_Delivery_Queue::spawn();
    }

    public static function retry_delays() {
        return SurveyJS_Integrations::retry_delays();
    }

    public static function deliver_job( $job, $survey ) {
        $hook = self::hooks_for_form( (int) $survey->id )[ $job['item'] ] ?? null;
        if ( ! $hook ) {
            return null;
        }
        $result = self::post( $hook, (string) $job['body'], (string) $job['key'] );
        self::record( $hook['id'], $result );
        return $result;
    }

    public static function resend_job( $survey, $settings, $hook_id, $entry ) {
        if ( ! isset( self::hooks_for_form( (int) $survey->id )[ $hook_id ] ) ) {
            return new WP_Error( 'surveyjs_hook_not_found', __( 'This Zap no longer gets entries of the form.', 'surveyjs' ) );
        }
        $snapshot = SurveyJS_Webhooks::snapshot( $survey, $settings, $entry->data, $entry->id, SurveyJS_Webhooks::EVENT, $entry->created_at );
        return array( 'body' => wp_json_encode( self::item( $snapshot, (string) $entry->id ) ) );
    }

    // Zapier answers 410 Gone once the Zap is turned off or deleted, and then the subscription is dropped here.
    private static function post( $hook, $body, $delivery ) {
        $response = wp_safe_remote_post( $hook['url'], array(
            'timeout'     => (int) apply_filters( 'surveyjs_integration_timeout', SurveyJS_Integration_Service::TIMEOUT, self::QUEUE_TYPE ),
            'redirection' => 0,
            'data_format' => 'body',
            'body'        => $body,
            'headers'     => array(
                'Content-Type'        => 'application/json; charset=utf-8',
                'X-SurveyJS-Event'    => SurveyJS_Webhooks::EVENT,
                'X-SurveyJS-Delivery' => $delivery,
            ),
        ) );
        if ( is_wp_error( $response ) ) {
            return self::result( false, 0, $response->get_error_message(), 'retry' );
        }
        $code = (int) wp_remote_retrieve_response_code( $response );
        if ( $code >= 200 && $code < 300 ) {
            return self::result( true, $code );
        }
        if ( 410 === $code ) {
            self::delete_hook( $hook['id'] );
            return self::result( false, $code, __( 'The Zap was turned off or deleted, so this form stopped sending entries to it.', 'surveyjs' ), 'permanent' );
        }
        $retry_after = wp_remote_retrieve_header( $response, 'retry-after' );
        return self::result( false, $code, trim( $code . ' ' . wp_remote_retrieve_response_message( $response ) ), 429 === $code || $code >= 500 ? 'retry' : 'permanent', is_numeric( $retry_after ) ? (int) $retry_after : 0 );
    }

    private static function result( $ok, $code, $error = '', $outcome = 'ok', $retry_after = 0 ) {
        return array(
            'ok'          => $ok,
            'code'        => $code,
            'error'       => $error,
            'outcome'     => $outcome,
            'retry_after' => $retry_after,
            'note'        => '',
        );
    }

    private static function record( $id, $result ) {
        $hooks = self::hooks();
        if ( ! isset( $hooks[ $id ] ) ) {
            return;
        }
        $hooks[ $id ]['last_sent'] = time();
        $hooks[ $id ]['last_ok'] = (bool) $result['ok'];
        $hooks[ $id ]['last_error'] = mb_substr( (string) $result['error'], 0, 300 );
        self::save_hooks( $hooks );
    }

    public static function secret_values( $values ) {
        return array_merge( (array) $values, array_values( array_map( function ( $hook ) {
            return (string) $hook['url'];
        }, self::hooks() ) ) );
    }

    private static function finish( $type, $message ) {
        set_transient( SurveyJS_Connections::NOTICE_TRANSIENT . get_current_user_id(), array( 'type' => $type, 'message' => $message ), MINUTE_IN_SECONDS );
        wp_safe_redirect( SurveyJS_Integrations::settings_url( 'zapier' ) );
        exit;
    }

    private static function require_capability() {
        if ( ! current_user_can( SurveyJS_SurveyJS::CAPABILITY ) ) {
            wp_die( esc_html__( 'Not allowed.', 'surveyjs' ), 403 );
        }
    }

    public static function handle_create_key() {
        self::require_capability();
        check_admin_referer( 'surveyjs_api_key_create' );
        $secret = self::create_key( sanitize_text_field( wp_unslash( $_POST['label'] ?? '' ) ), get_current_user_id() );
        if ( is_wp_error( $secret ) ) {
            self::finish( 'error', $secret->get_error_message() );
        }
        set_transient( self::NEW_KEY_TRANSIENT . get_current_user_id(), $secret, 5 * MINUTE_IN_SECONDS );
        self::finish( 'success', __( 'The API key is created. Copy it now: it is not shown again.', 'surveyjs' ) );
    }

    public static function handle_revoke_key() {
        self::require_capability();
        check_admin_referer( 'surveyjs_api_key_revoke' );
        $keys = self::keys();
        $id = sanitize_key( wp_unslash( $_POST['key'] ?? '' ) );
        if ( ! isset( $keys[ $id ] ) || ! self::revoke_key( $id ) ) {
            self::finish( 'error', __( 'The API key was not found.', 'surveyjs' ) );
        }
        /* translators: %s: API key name */
        self::finish( 'success', sprintf( __( '%s was revoked. Zaps that used it stopped getting entries.', 'surveyjs' ), $keys[ $id ]['label'] ) );
    }

    public static function handle_delete_hook() {
        self::require_capability();
        check_admin_referer( 'surveyjs_api_hook_delete' );
        if ( ! self::delete_hook( sanitize_key( wp_unslash( $_POST['hook'] ?? '' ) ) ) ) {
            self::finish( 'error', __( 'The Zap subscription was not found.', 'surveyjs' ) );
        }
        self::finish( 'success', __( 'The Zap no longer gets entries of this form. Turn it off in Zapier too, or it shows errors there.', 'surveyjs' ) );
    }

    private static function date( $time ) {
        return $time ? wp_date( get_option( 'date_format' ) . ' ' . get_option( 'time_format' ), (int) $time ) : __( 'Never', 'surveyjs' );
    }

    public static function render_card() {
        $keys = self::keys();
        $new_key = get_transient( self::NEW_KEY_TRANSIENT . get_current_user_id() );
        if ( false !== $new_key ) {
            delete_transient( self::NEW_KEY_TRANSIENT . get_current_user_id() );
        }
        ?>
        <div class="card sjs-integrations__service" id="<?php echo esc_attr( self::ANCHOR ); ?>">
            <h2 class="title"><?php esc_html_e( 'Zapier', 'surveyjs' ); ?></h2>
            <p><?php esc_html_e( 'Send each new entry to thousands of apps with Zapier: Google Sheets, HubSpot, Trello, Gmail and more. A Zap starts when a form gets an entry.', 'surveyjs' ); ?></p>
            <?php if ( ! self::https_ok() ) : ?>
                <div class="notice notice-warning inline"><p><?php esc_html_e( 'Zapier connects only to sites that open over HTTPS. Turn on HTTPS for this site first.', 'surveyjs' ); ?></p></div>
            <?php endif; ?>
            <?php if ( is_string( $new_key ) ) : ?>
                <div class="notice notice-success inline">
                    <p><label for="sjs-zapier-new-key"><strong><?php esc_html_e( 'Your new API key. Copy it now: it is not shown again.', 'surveyjs' ); ?></strong></label></p>
                    <p>
                        <input type="text" id="sjs-zapier-new-key" class="large-text code" value="<?php echo esc_attr( $new_key ); ?>" readonly />
                        <button type="button" class="button" data-copy="sjs-zapier-new-key" data-copied="<?php esc_attr_e( 'Copied', 'surveyjs' ); ?>"><?php esc_html_e( 'Copy', 'surveyjs' ); ?></button>
                    </p>
                </div>
            <?php endif; ?>
            <ol>
                <li><?php esc_html_e( 'Generate an API key below.', 'surveyjs' ); ?></li>
                <li>
                    <?php
                    printf(
                        wp_kses(
                            /* translators: %s: URL of the Zapier dashboard */
                            __( 'In <a href="%s" target="_blank" rel="noopener noreferrer">Zapier</a>, create a Zap and choose the app "SurveyJS Forms" with the trigger "New Entry".', 'surveyjs' ),
                            array( 'a' => array( 'href' => array(), 'target' => array(), 'rel' => array() ) )
                        ),
                        esc_url( self::ZAPIER_URL )
                    );
                    ?>
                </li>
                <li>
                    <?php esc_html_e( 'When Zapier asks you to sign in, paste the site address and the API key:', 'surveyjs' ); ?>
                    <br /><label for="sjs-zapier-site-url" class="screen-reader-text"><?php esc_html_e( 'Site address', 'surveyjs' ); ?></label>
                    <input type="text" id="sjs-zapier-site-url" class="regular-text code" value="<?php echo esc_attr( home_url( '/' ) ); ?>" readonly />
                    <button type="button" class="button" data-copy="sjs-zapier-site-url" data-copied="<?php esc_attr_e( 'Copied', 'surveyjs' ); ?>"><?php esc_html_e( 'Copy', 'surveyjs' ); ?></button>
                </li>
                <li><?php esc_html_e( 'Choose the form, test the trigger and turn the Zap on. New entries reach Zapier within a minute.', 'surveyjs' ); ?></li>
            </ol>
            <h3><?php esc_html_e( 'API keys', 'surveyjs' ); ?></h3>
            <?php if ( $keys ) : ?>
                <table class="widefat striped sjs-integrations__connections">
                    <thead><tr>
                        <th scope="col"><?php esc_html_e( 'Key', 'surveyjs' ); ?></th>
                        <th scope="col"><?php esc_html_e( 'Last used', 'surveyjs' ); ?></th>
                        <th scope="col"><span class="screen-reader-text"><?php esc_html_e( 'Actions', 'surveyjs' ); ?></span></th>
                    </tr></thead>
                    <tbody>
                    <?php foreach ( $keys as $key ) : ?>
                        <?php self::render_key_row( $key ); ?>
                    <?php endforeach; ?>
                    </tbody>
                </table>
            <?php else : ?>
                <p class="description"><?php esc_html_e( 'No API keys yet.', 'surveyjs' ); ?></p>
            <?php endif; ?>
            <details class="sjs-integrations__add"<?php echo $keys ? '' : ' open'; ?>>
                <summary><?php echo esc_html( $keys ? __( 'Generate another API key', 'surveyjs' ) : __( 'Generate an API key', 'surveyjs' ) ); ?></summary>
                <form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" class="sjs-integrations__form">
                    <input type="hidden" name="action" value="surveyjs_api_key_create" />
                    <?php wp_nonce_field( 'surveyjs_api_key_create' ); ?>
                    <p>
                        <label for="sjs-zapier-key-label"><?php esc_html_e( 'Name', 'surveyjs' ); ?></label><br />
                        <input type="text" class="regular-text" name="label" id="sjs-zapier-key-label" maxlength="100" placeholder="<?php esc_attr_e( 'For example: Zapier, marketing team', 'surveyjs' ); ?>" />
                    </p>
                    <p><button type="submit" class="button button-primary"><?php esc_html_e( 'Generate API key', 'surveyjs' ); ?></button></p>
                </form>
            </details>
            <h3><?php esc_html_e( 'Zaps that get entries', 'surveyjs' ); ?></h3>
            <?php self::render_hooks( self::hooks() ); ?>
        </div>
        <?php
    }

    private static function render_key_row( $key ) {
        $user = get_userdata( (int) $key['created_by'] );
        ?>
        <tr>
            <td>
                <strong><?php echo esc_html( $key['label'] ); ?></strong><br />
                <code><?php echo esc_html( self::KEY_PREFIX . '…' . $key['hint'] ); ?></code><br />
                <span class="description">
                    <?php
                    printf(
                        /* translators: 1: date, 2: user name */
                        esc_html__( 'Created %1$s by %2$s', 'surveyjs' ),
                        esc_html( self::date( $key['created_at'] ) ),
                        esc_html( $user ? $user->display_name : __( 'a deleted user', 'surveyjs' ) )
                    );
                    ?>
                </span>
                <?php if ( ! self::key_works( $key ) ) : ?>
                    <br /><span class="sjs-integrations__status is-error"><?php esc_html_e( 'Does not work: the user who created it can no longer manage the plugin. Generate a new key.', 'surveyjs' ); ?></span>
                <?php endif; ?>
            </td>
            <td><?php echo esc_html( self::date( $key['last_used'] ) ); ?></td>
            <td class="sjs-integrations__actions">
                <form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" data-confirm="<?php esc_attr_e( 'Revoke this key? Zaps that use it stop getting entries until you connect them again with a new key.', 'surveyjs' ); ?>">
                    <input type="hidden" name="action" value="surveyjs_api_key_revoke" />
                    <input type="hidden" name="key" value="<?php echo esc_attr( $key['id'] ); ?>" />
                    <?php wp_nonce_field( 'surveyjs_api_key_revoke' ); ?>
                    <button type="submit" class="button-link button-link-delete"><?php esc_html_e( 'Revoke', 'surveyjs' ); ?></button>
                </form>
            </td>
        </tr>
        <?php
    }

    private static function render_hooks( $hooks ) {
        if ( ! $hooks ) {
            ?>
            <p class="description"><?php esc_html_e( 'None yet. A Zap appears here when you turn it on in Zapier, and disappears when you turn it off.', 'surveyjs' ); ?></p>
            <?php
            return;
        }
        ?>
        <table class="widefat striped sjs-integrations__connections">
            <thead><tr>
                <th scope="col"><?php esc_html_e( 'Form', 'surveyjs' ); ?></th>
                <th scope="col"><?php esc_html_e( 'Last entry sent', 'surveyjs' ); ?></th>
                <th scope="col"><span class="screen-reader-text"><?php esc_html_e( 'Actions', 'surveyjs' ); ?></span></th>
            </tr></thead>
            <tbody>
            <?php foreach ( $hooks as $hook ) : ?>
                <?php $survey = SurveyJS_Forms::find( (int) $hook['form'] ); ?>
                <tr>
                    <td>
                        <?php if ( $survey ) : ?>
                            <a href="<?php echo esc_url( add_query_arg( array( 'page' => 'surveyjs_editor', 'id' => (int) $survey->id, 'tab' => SurveyJS_Integrations::TAB ), admin_url( 'admin.php' ) ) ); ?>"><?php echo esc_html( $survey->name ); ?></a>
                        <?php else : ?>
                            <?php esc_html_e( 'Deleted form', 'surveyjs' ); ?>
                        <?php endif; ?>
                        <br /><span class="description">
                            <?php
                            /* translators: %s: date */
                            printf( esc_html__( 'Since %s', 'surveyjs' ), esc_html( self::date( $hook['created_at'] ) ) );
                            ?>
                        </span>
                    </td>
                    <td>
                        <?php echo esc_html( self::date( $hook['last_sent'] ) ); ?>
                        <?php if ( false === $hook['last_ok'] ) : ?>
                            <br /><span class="sjs-integrations__status is-error"><?php echo esc_html( $hook['last_error'] ); ?></span>
                        <?php endif; ?>
                    </td>
                    <td class="sjs-integrations__actions">
                        <form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" data-confirm="<?php esc_attr_e( 'Stop sending entries of this form to the Zap? Turn the Zap off in Zapier too.', 'surveyjs' ); ?>">
                            <input type="hidden" name="action" value="surveyjs_api_hook_delete" />
                            <input type="hidden" name="hook" value="<?php echo esc_attr( $hook['id'] ); ?>" />
                            <?php wp_nonce_field( 'surveyjs_api_hook_delete' ); ?>
                            <button type="submit" class="button-link button-link-delete"><?php esc_html_e( 'Remove', 'surveyjs' ); ?></button>
                        </form>
                    </td>
                </tr>
            <?php endforeach; ?>
            </tbody>
        </table>
        <?php
    }

    // Zaps are set up in Zapier, not in the form, so the form editor only lists them.
    public static function render_editor_section( $survey ) {
        $hooks = array_filter( self::hooks(), function ( $hook ) use ( $survey ) {
            return (int) $hook['form'] === (int) $survey->id;
        } );
        ?>
        <h2 class="title wp-sjs-integrations__webhooks" id="wp-sjs-zapier"><?php esc_html_e( 'Zapier', 'surveyjs' ); ?></h2>
        <p class="description">
            <?php esc_html_e( 'Zaps get the entries of this form through the SurveyJS Forms app in Zapier: you choose the form in Zapier, not here.', 'surveyjs' ); ?>
            <a href="<?php echo esc_url( SurveyJS_Integrations::settings_url( 'zapier' ) ); ?>" target="_blank" rel="noopener"><?php esc_html_e( 'Set up Zapier', 'surveyjs' ); ?></a>
        </p>
        <?php if ( ! $hooks ) : ?>
            <p><?php esc_html_e( 'No Zap gets the entries of this form yet.', 'surveyjs' ); ?></p>
        <?php else : ?>
            <ul>
                <?php foreach ( $hooks as $hook ) : ?>
                    <li>
                        <?php
                        printf(
                            /* translators: 1: date the Zap was turned on, 2: date of the last entry sent or "Never" */
                            esc_html__( 'Zap turned on %1$s, last entry sent: %2$s', 'surveyjs' ),
                            esc_html( self::date( $hook['created_at'] ) ),
                            esc_html( self::date( $hook['last_sent'] ) )
                        );
                        ?>
                        <?php if ( false === $hook['last_ok'] ) : ?>
                            <br /><span class="wp-sjs-webhook-log__error"><?php echo esc_html( $hook['last_error'] ); ?></span>
                        <?php endif; ?>
                    </li>
                <?php endforeach; ?>
            </ul>
        <?php endif; ?>
        <?php
    }
}

SurveyJS_Zapier::init();
