<?php
if ( ! defined( 'ABSPATH' ) ) exit;

class SurveyJS_Themes {

    const DEFAULT_PRESET = 'default-light-panelless';

    public static function url() {
        return add_query_arg( 'ver', (string) filemtime( __DIR__ . '/themes/surveyjs-themes.json' ), plugins_url( 'themes/surveyjs-themes.json', __FILE__ ) );
    }

    public static function presets() {
        static $presets = null;
        if ( null === $presets ) {
            $presets = wp_json_file_decode( __DIR__ . '/themes/surveyjs-themes.json', array( 'associative' => true ) );
            $presets = is_array( $presets ) ? $presets : array();
        }
        return $presets;
    }

    public static function labels() {
        $labels = array();
        foreach ( array_keys( self::presets() ) as $slug ) {
            $panelless = str_ends_with( $slug, '-panelless' );
            $label = ucwords( str_replace( '-', ' ', preg_replace( '/-panelless$/', '', $slug ) ) );
            /* translators: %s: theme name */
            $labels[ $slug ] = $panelless ? sprintf( __( '%s (panelless)', 'surveyjs' ), $label ) : $label;
        }
        return $labels;
    }

    public static function decode( $raw_theme ) {
        $theme = SurveyJS_Client::decode_survey_json( $raw_theme, false );
        return empty( (array) $theme ) ? self::presets()[ self::DEFAULT_PRESET ] : $theme;
    }

    public static function resolve( $survey ) {
        $settings = SurveyJS_Form_Settings::get( $survey );
        return array(
            'mode'  => $settings['themeMode'],
            'theme' => self::decode( $survey->theme ),
            'transparentBackground' => $settings['transparentBackground'],
        );
    }
}
