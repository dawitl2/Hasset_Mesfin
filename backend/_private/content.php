<?php
declare(strict_types=1);

function default_content_file(): string { return PRIVATE_ROOT . '/seed-content.json'; }
function decode_json_object(string $json): array { $value = json_decode($json, true, 512, JSON_THROW_ON_ERROR); if (!is_array($value)) throw new RuntimeException('Expected a JSON object.'); return $value; }

function merge_content_defaults(array $defaults, array $stored): array {
    foreach ($stored as $key => $value) {
        if (isset($defaults[$key]) && is_array($defaults[$key]) && is_array($value) && !array_is_list($defaults[$key]) && !array_is_list($value)) {
            $defaults[$key] = merge_content_defaults($defaults[$key], $value);
        } else {
            $defaults[$key] = $value;
        }
    }
    return $defaults;
}

function load_base_content(): array {
    $statement = db()->prepare("SELECT content_json FROM cms_content WHERE content_key = 'site'"); $statement->execute(); $json = $statement->fetchColumn();
    $fallback = @file_get_contents(default_content_file());
    $defaults = is_string($fallback) ? decode_json_object($fallback) : [];
    if (is_string($json) && $json !== '') return merge_content_defaults($defaults, decode_json_object($json));
    return $defaults;
}

function save_base_content(array $content, int $adminId): void {
    $json = json_encode($content, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    $statement = db()->prepare("INSERT INTO cms_content (content_key, content_json, updated_by) VALUES ('site', ?, ?) ON DUPLICATE KEY UPDATE content_json=VALUES(content_json), updated_by=VALUES(updated_by), version=version+1");
    $statement->execute([$json, $adminId]);
}

function public_portfolio(): array {
    $projects = db()->query("SELECT p.*, c.name AS category_name FROM portfolio_projects p JOIN portfolio_categories c ON c.id=p.category_id WHERE p.is_published=1 AND c.is_published=1 ORDER BY p.sort_order, p.id")->fetchAll();
    $imageQuery = db()->prepare('SELECT * FROM portfolio_images WHERE project_id = ? ORDER BY sort_order, id');
    foreach ($projects as &$project) {
        $imageQuery->execute([(int)$project['id']]); $images = $imageQuery->fetchAll();
        $items = array_map(static fn(array $image): array => [
            'id' => (int)$image['id'], 'src' => $image['file_path'], 'alt' => $image['alt_text'], 'title' => $image['title'], 'caption' => $image['caption'],
            'client' => $project['partner_name'], 'category' => $project['category_name'], 'year' => $project['project_date'], 'position' => $image['focal_position'], 'featured' => (bool)$image['is_featured'],
        ], $images);
        $cover = $items[0] ?? null;
        foreach ($items as $item) if ((int)$item['id'] === (int)$project['cover_image_id']) { $cover = $item; break; }
        $project = [
            'id' => (int)$project['id'], 'slug' => $project['slug'], 'number' => $project['number_label'], 'title' => $project['title'], 'subtitle' => $project['subtitle'],
            'partner' => $project['partner_name'], 'partnerUrl' => $project['partner_url'], 'category' => $project['category_name'], 'kind' => $project['project_kind'], 'date' => $project['project_date'],
            'description' => $project['description'], 'cover' => $cover['src'] ?? '', 'coverAlt' => $cover['alt'] ?? '', 'position' => $project['cover_position'],
            'published' => true, 'featured' => (bool)$project['is_featured'], 'showreelUrl' => $project['showreel_url'], 'items' => $items,
        ];
    }
    return $projects;
}

function public_content(): array { $content = load_base_content(); $projects = public_portfolio(); if ($projects) $content['collections'] = $projects; return $content; }

function set_path(array &$target, string $path, mixed $value): void {
    $parts = explode('.', $path); $cursor =& $target;
    foreach ($parts as $index => $part) { if ($index === count($parts) - 1) { $cursor[$part] = $value; return; } if (!isset($cursor[$part]) || !is_array($cursor[$part])) $cursor[$part] = []; $cursor =& $cursor[$part]; }
}

function get_path(array $target, string $path, mixed $default = ''): mixed {
    foreach (explode('.', $path) as $part) { if (!is_array($target) || !array_key_exists($part, $target)) return $default; $target = $target[$part]; }
    return $target;
}

function seed_content_and_portfolio(array $seed, int $adminId): void {
    $pdo = db(); $existing = $pdo->query("SELECT COUNT(*) FROM cms_content WHERE content_key='site'")->fetchColumn();
    if ((int)$existing === 0) save_base_content($seed, $adminId);
    $categorySelect = $pdo->prepare('SELECT id FROM portfolio_categories WHERE slug = ?');
    $categoryInsert = $pdo->prepare('INSERT INTO portfolio_categories (name, slug, description, sort_order) VALUES (?, ?, ?, ?)');
    $projectSelect = $pdo->prepare('SELECT id FROM portfolio_projects WHERE slug = ?');
    $projectInsert = $pdo->prepare('INSERT INTO portfolio_projects (category_id, slug, number_label, title, subtitle, project_kind, project_date, description, credits, partner_name, partner_url, cover_position, showreel_url, is_featured, is_published, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
    $imageInsert = $pdo->prepare('INSERT INTO portfolio_images (project_id, file_path, alt_text, title, caption, focal_position, is_featured, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
    foreach (($seed['collections'] ?? []) as $order => $collection) {
        $categorySlug = slugify((string)$collection['category']); $categorySelect->execute([$categorySlug]); $categoryId = $categorySelect->fetchColumn();
        if (!$categoryId) { $categoryInsert->execute([$collection['category'], $categorySlug, '', $order]); $categoryId = (int)$pdo->lastInsertId(); }
        $projectSelect->execute([$collection['slug']]); if ($projectSelect->fetchColumn()) continue;
        $projectInsert->execute([$categoryId, $collection['slug'], $collection['number'], $collection['title'], $collection['subtitle'], $collection['kind'] ?? 'modeling', $collection['date'] ?? '', $collection['description'], '', $collection['partner'], $collection['partnerUrl'], $collection['position'] ?? '50% 50%', $collection['showreelUrl'] ?? '', (int)!empty($collection['featured']), (int)(!isset($collection['published']) || $collection['published']), $order]);
        $projectId = (int)$pdo->lastInsertId(); $coverImageId = null;
        foreach (($collection['items'] ?? []) as $imageOrder => $image) { $imageInsert->execute([$projectId, $image['src'], $image['alt'], $image['title'], $image['caption'] ?? $image['title'], $image['position'] ?? '50% 50%', (int)!empty($image['featured']), $imageOrder]); $imageId = (int)$pdo->lastInsertId(); if ($image['src'] === $collection['cover']) $coverImageId = $imageId; }
        if ($coverImageId) { $update = $pdo->prepare('UPDATE portfolio_projects SET cover_image_id=? WHERE id=?'); $update->execute([$coverImageId, $projectId]); }
    }
}
