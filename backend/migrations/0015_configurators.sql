-- Конфигураторы — онлайн-конфигураторы DKC по ссылкам клиента (2026-10-18) вместо заглушек:
-- Fix Combitech (кабельные лотки) и Jupiter (молниезащита и заземление). Ссылки внешние — открываются на сайте DKC.
-- На пустой базе ничего не делает: конфигураторы добавит сид (seed.rs) уже с этими ссылками.
UPDATE configurators SET url = 'https://www.dkc.ru/ru/support/software/fix/cabletray/' WHERE slug = 'fix-combitech';

UPDATE products SET configurator_id = NULL WHERE configurator_id IN (SELECT id FROM configurators WHERE slug = 'kabel-kanaly');
DELETE FROM configurators WHERE slug = 'kabel-kanaly';

INSERT INTO configurators (slug, name, description, url, image_url)
SELECT 'molniezashchita', 'Конфигуратор молниезащиты и заземления',
       'Jupiter — подбор молниезащиты и заземления для частного дома: по размерам кровли и фасада, типу грунта и региону рассчитывает комплектующие и формирует спецификацию.',
       'https://www.dkc.ru/ru/support/configurators/jupiter/', '/configurators/molniezashchita.svg'
WHERE EXISTS (SELECT 1 FROM configurators) AND NOT EXISTS (SELECT 1 FROM configurators WHERE slug = 'molniezashchita');
