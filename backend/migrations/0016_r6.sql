-- Доработки R6 (2026-10-19).
-- Проекты: фильтр «Продукция» — из списка, который вводят вручную (как «Услуга»): в проектах в основном продукция,
-- которой нет в каталоге. Чтобы фильтр не опустел, заполняем его разделами каталога применённых товаров (как было).
ALTER TABLE projects ADD COLUMN product_tags text[] NOT NULL DEFAULT '{}';

UPDATE projects p SET product_tags = t.tags
FROM (
  SELECT x.project_id, array_agg(x.name ORDER BY x.sort, x.id) AS tags
  FROM (
    SELECT DISTINCT pp.project_id, tc.id, tc.name, tc.sort
    FROM project_products pp JOIN products pr ON pr.id = pp.product_id
    JOIN categories c ON c.id = pr.category_id JOIN categories tc ON tc.path = split_part(c.path, '/', 1)
  ) x GROUP BY x.project_id
) t
WHERE t.project_id = p.id;

-- Проекты: несколько видео вместо одного.
ALTER TABLE projects ADD COLUMN videos text[] NOT NULL DEFAULT '{}';
UPDATE projects SET videos = ARRAY[video_url] WHERE COALESCE(video_url, '') <> '';
ALTER TABLE projects DROP COLUMN video_url;

-- Новости: галерея и видео (YouTube).
ALTER TABLE news ADD COLUMN photos text[] NOT NULL DEFAULT '{}';
ALTER TABLE news ADD COLUMN videos text[] NOT NULL DEFAULT '{}';
