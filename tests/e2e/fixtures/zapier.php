<?php
// Runs inside the WordPress container (php reads it from stdin).
require '/var/www/html/wp-load.php'; // phpcs:ignore WordPressVIPMinimum.Files.IncludingFile.NotAbsolutePath -- the path is absolute; php reads this script from stdin, so __DIR__ is the working directory, not this folder.

$command = $argv[1] ?? '';
$e2e_keys = function () {
    return array_filter( SurveyJS_Zapier::keys(), function ( $key ) {
        return 0 === strpos( (string) $key['label'], 'E2E' );
    } );
};

if ( 'clear' === $command ) {
    foreach ( array_keys( $e2e_keys() ) as $id ) {
        SurveyJS_Zapier::revoke_key( $id );
    }
    delete_option( 'surveyjs_e2e_zapier_mock' );
    echo '{}';
} elseif ( 'state' === $command ) {
    $form_id = (int) ( $argv[2] ?? 0 );
    echo wp_json_encode( array(
        'mock'  => get_option( 'surveyjs_e2e_zapier_mock', array() ),
        'keys'  => array_values( array_map( function ( $key ) {
            return array_diff_key( $key, array( 'hash' => true ) );
        }, $e2e_keys() ) ),
        'hooks' => array_values( array_filter( SurveyJS_Zapier::hooks(), function ( $hook ) use ( $form_id ) {
            return (int) $hook['form'] === $form_id;
        } ) ),
        'log'   => SurveyJS_Delivery_Queue::log_entries( $form_id ),
    ) );
} elseif ( 'redact' === $command ) {
    echo wp_json_encode( SurveyJS_AI_Abilities::redact( (string) ( $argv[2] ?? '' ) ) );
}
