<?php
require '/var/www/html/wp-load.php'; // phpcs:ignore WordPressVIPMinimum.Files.IncludingFile.NotAbsolutePath -- the path is absolute; php reads this script from stdin, so __DIR__ is the working directory, not this folder.

$command = $argv[1] ?? '';
if ( 'create' === $command ) {
    $json = array( 'elements' => array( array( 'type' => 'text', 'name' => 'e2e_question', 'title' => 'What is your name?' ) ) );
    $form_id = SurveyJS_Forms::create( array( 'name' => 'E2E asset versions', 'json' => wp_json_encode( $json ) ) );
    $post_id = wp_insert_post( array(
        'post_title'   => 'E2E asset versions',
        'post_status'  => 'publish',
        'post_author'  => 1,
        'post_content' => '[surveyjs id="' . $form_id . '"]',
    ) );
    echo wp_json_encode( array(
        'formId'    => $form_id,
        'postId'    => $post_id,
        'postUrl'   => get_permalink( $post_id ),
        'wpVersion' => get_bloginfo( 'version' ),
    ) ), "\n";
} elseif ( 'cleanup' === $command ) {
    SurveyJS_Forms::delete( absint( $argv[2] ?? 0 ) );
    wp_delete_post( absint( $argv[3] ?? 0 ), true );
    echo "{}\n";
}
