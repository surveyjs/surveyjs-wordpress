<?php
if ( ! defined( 'ABSPATH' ) ) exit;

class SurveyJS_Upgrade_Notice {

    const FLAG_OPTION = 'surveyjs_updated_from_legacy';
    const VERSION_OPTION = 'surveyjs_version';
    const CAPABILITY = 'manage_options';

    public static function init() {
        add_action( 'init', array( __CLASS__, 'store_version' ), 2 );
        add_action( 'in_plugin_update_message-' . plugin_basename( __DIR__ . '/surveyjs.php' ), array( __CLASS__, 'render_update_message' ), 10, 2 );
    }

    public static function flag_legacy_update() {
        update_option( self::FLAG_OPTION, 1 );
    }

    public static function store_version() {
        if ( get_option( self::VERSION_OPTION ) !== SURVEYJS_VERSION ) {
            update_option( self::VERSION_OPTION, SURVEYJS_VERSION );
        }
    }

    public static function is_active() {
        return get_option( self::FLAG_OPTION )
            && ! defined( 'SURVEYJS_ADDON_VERSION' )
            && current_user_can( self::CAPABILITY );
    }

    public static function render_card() {
        if ( ! self::is_active() ) {
            return;
        }
        ?>
        <div class="card wp-sjs-upgrade-card">
            <?php // No-break spaces after "to" and a no-break hyphen in "add-on" keep "to the free add-on" on one line. ?>
            <h2><?php esc_html_e( 'Visual editing has moved to the free add‑on', 'surveyjs' ); ?></h2>
            <p><?php esc_html_e( "In SurveyJS Forms, you can edit your form's JSON and preview the result in the Config tab.", 'surveyjs' ); ?></p>
            <p><?php esc_html_e( 'Install the free SurveyJS Forms Add-on to open and edit your existing forms visually with Survey Creator in the same tab. The add-on also lets you export forms and submissions as PDFs, view charts for individual forms, and track submissions across all forms in the Dashboard.', 'surveyjs' ); ?></p>
            <p><?php esc_html_e( 'The add-on is available as a separate download from the SurveyJS website because it includes commercial SurveyJS libraries. You can use it as provided on a live WordPress site for free, with no license key required.', 'surveyjs' ); ?></p>
            <p>
                <a href="<?php echo esc_url( SurveyJS_Upsell::url( 'getting-started-upgrade' ) ); ?>" class="button button-primary" target="_blank" rel="noopener"><?php esc_html_e( 'Learn about the free add-on', 'surveyjs' ); ?><span class="screen-reader-text"><?php esc_html_e( '(opens in a new tab)', 'surveyjs' ); ?></span></a>
            </p>
        </div>
        <?php
    }

    public static function render_update_message( $plugin_data, $response ) {
        if ( ! is_object( $response ) || empty( $response->upgrade_notice ) ) {
            return;
        }
        echo '<br /><strong>' . esc_html( wp_strip_all_tags( (string) $response->upgrade_notice ) ) . '</strong>';
    }
}
