<?php
/*
 * Test double for Zapier, installed as a mu-plugin: only the fake Zap URLs under hooks.zapier.com/hooks/standard/e2e/
 * are answered here (".../gone/" with 410, ".../fail/" with 500, others with 200), and the HTTP sandbox may use the API.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

const SURVEYJS_ZAPIER_MOCK_OPTION = 'surveyjs_e2e_zapier_mock';
const SURVEYJS_ZAPIER_MOCK_URL = 'https://hooks.zapier.com/hooks/standard/e2e/';

add_filter( 'surveyjs_api_require_https', '__return_false' );

add_filter( 'pre_http_request', function ( $preempt, $args, $url ) {
    if ( 0 !== strpos( $url, SURVEYJS_ZAPIER_MOCK_URL ) ) {
        return $preempt;
    }
    $requests = get_option( SURVEYJS_ZAPIER_MOCK_OPTION, array() );
    $requests[] = array(
        'url'     => $url,
        'headers' => $args['headers'] ?? array(),
        'body'    => json_decode( (string) ( $args['body'] ?? '' ), true ),
    );
    update_option( SURVEYJS_ZAPIER_MOCK_OPTION, $requests, false );
    $code = false !== strpos( $url, '/gone/' ) ? 410 : ( false !== strpos( $url, '/fail/' ) ? 500 : 200 );
    return array(
        'headers'  => array( 'content-type' => 'application/json' ),
        'body'     => wp_json_encode( array( 'status' => 200 === $code ? 'success' : 'error' ) ),
        'response' => array( 'code' => $code, 'message' => get_status_header_desc( $code ) ),
        'cookies'  => array(),
        'filename' => null,
    );
}, 10, 3 );
