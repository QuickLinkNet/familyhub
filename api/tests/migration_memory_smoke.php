<?php
declare(strict_types=1);

$database = new PDO('sqlite::memory:');
$database->exec('PRAGMA foreign_keys = ON');
$files = glob(dirname(__DIR__) . '/database/migrations/*.sql') ?: [];
sort($files, SORT_NATURAL);
foreach ($files as $file) {
    $sql = file_get_contents($file);
    if ($sql === false) {
        fwrite(STDERR, "Could not read migration {$file}.\n");
        exit(1);
    }
    $database->exec($sql);
}

$columns = $database->query('PRAGMA table_info(tasks)')->fetchAll(PDO::FETCH_ASSOC);
$names = array_column($columns, 'name');
foreach (['routine_period', 'repeat_days', 'series_uuid', 'reward_points'] as $required) {
    if (!in_array($required, $names, true)) {
        fwrite(STDERR, "Migration column {$required} is missing.\n");
        exit(1);
    }
}
$calendarColumns = array_column($database->query('PRAGMA table_info(calendar_events)')->fetchAll(PDO::FETCH_ASSOC), 'name');
foreach (['recurrence_frequency', 'recurrence_interval', 'recurrence_until', 'recurrence_weekdays_json', 'reminder_offsets_json', 'board_sound', 'is_private', 'icon', 'card_group', 'day_part', 'is_surprise'] as $required) {
    if (!in_array($required, $calendarColumns, true)) { fwrite(STDERR, "Calendar migration column {$required} is missing.\n"); exit(1); }
}
$familyColumns = array_column($database->query('PRAGMA table_info(family_members)')->fetchAll(PDO::FETCH_ASSOC), 'name');
if (!in_array('birth_date', $familyColumns, true)) { fwrite(STDERR, "Family birth_date migration column is missing.\n"); exit(1); }
$memoryEventColumns = array_column($database->query('PRAGMA table_info(memory_events)')->fetchAll(PDO::FETCH_ASSOC), 'name');
if (!in_array('cover_media_uuid', $memoryEventColumns, true)) { fwrite(STDERR, "Memory cover migration column is missing.\n"); exit(1); }
$shareColumns = array_column($database->query('PRAGMA table_info(memory_share_links)')->fetchAll(PDO::FETCH_ASSOC), 'name');
foreach (['event_uuid', 'token_hash', 'pin_hash', 'expires_at', 'revoked_at'] as $required) {
    if (!in_array($required, $shareColumns, true)) { fwrite(STDERR, "Memory share column {$required} is missing.\n"); exit(1); }
}
$preferenceSql = (string) $database->query("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'profile_preferences'")->fetchColumn();
if (!str_contains($preferenceSql, "'TIMELINE'") || !str_contains($preferenceSql, "'FIVE_DAY'")) { fwrite(STDERR, "Calendar preference views are missing.\n"); exit(1); }
foreach (['external_calendar_events', 'google_calendar_events'] as $table) {
    $eventColumns = array_column($database->query("PRAGMA table_info({$table})")->fetchAll(PDO::FETCH_ASSOC), 'name');
    if (!in_array('is_private', $eventColumns, true)) { fwrite(STDERR, "Privacy column on {$table} is missing.\n"); exit(1); }
}
foreach (['rewards', 'reward_ledger', 'shopping_lists', 'shopping_items', 'meal_recipes', 'meal_recipe_ingredients', 'meal_plan_entries', 'routine_templates', 'routine_steps', 'routine_runs', 'routine_run_steps', 'push_vapid_keys', 'push_subscriptions', 'push_deliveries', 'calendar_event_skips', 'planner_magnets', 'planner_places', 'planner_place_days'] as $table) {
    $exists = $database->query("SELECT COUNT(*) FROM sqlite_master WHERE type = 'table' AND name = '{$table}'")->fetchColumn();
    if ((int) $exists !== 1) { fwrite(STDERR, "Migration table {$table} is missing.\n"); exit(1); }
}
$albumShareExists = $database->query("SELECT COUNT(*) FROM sqlite_master WHERE type = 'table' AND name = 'memory_album_share_links'")->fetchColumn();
if ((int) $albumShareExists !== 1) { fwrite(STDERR, "Memory album share table is missing.\n"); exit(1); }
$albumShareColumns = array_column($database->query('PRAGMA table_info(memory_album_share_links)')->fetchAll(PDO::FETCH_ASSOC), 'name');
foreach (['scope', 'token_ciphertext'] as $required) {
    if (!in_array($required, $albumShareColumns, true)) { fwrite(STDERR, "Memory album share column {$required} is missing.\n"); exit(1); }
}
$selectedShareExists = $database->query("SELECT COUNT(*) FROM sqlite_master WHERE type = 'table' AND name = 'memory_album_share_events'")->fetchColumn();
if ((int) $selectedShareExists !== 1) { fwrite(STDERR, "Selected album share table is missing.\n"); exit(1); }

echo "In-memory migration smoke test passed.\n";
