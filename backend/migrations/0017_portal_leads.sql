-- номер заявки в портале ТЭК (portal.tectj.com «Входящие»), куда сайт передаёт заявки: integration_outbox target = 'portal'
ALTER TABLE leads ADD COLUMN IF NOT EXISTS portal_id bigint;
