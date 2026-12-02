<?php
if ( ! defined( 'ABSPATH' ) ) exit;

class SurveyJS_Spam {

    const STOP_WORDS_SETTING = 'stop_words';
    const WORD_CHARACTER = '\p{L}\p{N}\p{M}';
    const NON_SPACED_SCRIPTS = '\p{Han}\p{Hiragana}\p{Katakana}\p{Thai}\p{Lao}\p{Khmer}\p{Myanmar}\p{Tibetan}';

    public static function message() {
        return __( 'We couldn\'t accept your submission because it was flagged as possible spam. Please review your answers and try again. If the problem persists, contact the site owner.', 'surveyjs' );
    }

    public static function reject() {
        wp_send_json_error( array( 'message' => self::message() ), 403 );
    }

    public static function stop_words() {
        $settings = (array) get_option( 'surveyjs-settings' );
        return self::parse_stop_words( (string) ( $settings[ self::STOP_WORDS_SETTING ] ?? '' ) );
    }

    public static function parse_stop_words( $text ) {
        $words = array_map( static function ( $word ) {
            return trim( (string) preg_replace( '/\s+/u', ' ', $word ) );
        }, (array) preg_split( '/[\r\n,]+/', (string) $text ) );
        return array_values( array_unique( array_filter( $words, 'strlen' ) ) );
    }

    public static function sanitize_stop_words( $text ) {
        return implode( "\n", self::parse_stop_words( sanitize_textarea_field( (string) $text ) ) );
    }

    public static function stop_words_configured() {
        return array() !== self::stop_words();
    }

    public static function stop_words_enabled( $settings ) {
        return ! empty( $settings['stopWordsEnabled'] ) && self::stop_words_configured();
    }

    public static function has_stop_words( $data ) {
        $patterns = array_map( array( __CLASS__, 'stop_word_pattern' ), self::stop_words() );
        foreach ( self::text_values( $data ) as $value ) {
            foreach ( $patterns as $pattern ) {
                if ( preg_match( $pattern, $value ) ) {
                    return true;
                }
            }
        }
        return false;
    }

    public static function stop_word_pattern( $word ) {
        $parts = preg_split( '/\s+/u', trim( $word ) );
        $quoted = implode( '\s+', array_map( static function ( $part ) {
            return preg_quote( $part, '/' );
        }, $parts ) );
        $lead = self::needs_boundary( mb_substr( $word, 0, 1 ) ) ? '(?<![' . self::WORD_CHARACTER . '])' : '';
        $trail = self::needs_boundary( mb_substr( $word, -1 ) ) ? '(?![' . self::WORD_CHARACTER . '])' : '';
        return '/' . $lead . $quoted . $trail . '/iu';
    }

    private static function needs_boundary( $character ) {
        return 1 === preg_match( '/^[' . self::WORD_CHARACTER . ']$/u', $character )
            && 1 !== preg_match( '/^[' . self::NON_SPACED_SCRIPTS . ']$/u', $character );
    }

    private static function text_values( $value ) {
        if ( is_string( $value ) ) {
            return '' === $value || preg_match( '/^data:[\w.+-]+\/[\w.+-]+;base64,/', $value ) ? array() : array( $value );
        }
        if ( ! is_array( $value ) ) {
            return array();
        }
        if ( isset( $value['content'], $value['name'] ) ) {
            unset( $value['content'] );
        }
        $values = array();
        foreach ( $value as $item ) {
            $values = array_merge( $values, self::text_values( $item ) );
        }
        return $values;
    }
}
