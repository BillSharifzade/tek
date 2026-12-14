//! Заявки с сайта во «Входящие» портала ТЭК (portal.tectj.com, канал «Сайт»): `POST /api/site/lead`
//! с заголовком `X-Site-Key`. Ключ даёт право только подать заявку; он живёт в `.env` сервера (PORTAL_SITE_KEY)
//! и не попадает ни в репозиторий, ни в браузер — заявка уходит из outbox бэкенда (target `portal`).

use serde_json::{json, Value};

use crate::services::mail::LeadMail;

/// Тело заявки для портала. Тип сайта → тип портала: заявка на товар (`product`) — `price` с названием товара в `product`;
/// с текстом или темой — `question`; только имя и телефон — `callback` (портал требует текст для всех типов, кроме него).
pub fn lead_body(l: &LeadMail<'_>, company: Option<&str>) -> Value {
    let product = if l.kind == "product" { l.service } else { None };
    let topic = if product.is_none() { l.service.map(|s| format!("Тема: {s}")) } else { None };
    let message = [topic.as_deref(), Some(l.note).filter(|n| !n.is_empty())].into_iter().flatten().collect::<Vec<_>>().join("\n\n");
    let kind = match () {
        _ if l.kind == "product" => "price",
        _ if message.is_empty() => "callback",
        _ => "question",
    };
    let mut body = json!({ "kind": kind, "name": l.name, "phone": l.phone });
    let fields = [("email", l.email), ("message", Some(message.as_str()).filter(|m| !m.is_empty())), ("product", product), ("company", company), ("page", l.page)];
    for (key, value) in fields {
        if let Some(v) = value {
            body[key] = json!(v);
        }
    }
    body
}

/// Ответ портала: принято (номер заявки в портале; 0 — проверка связи) или сбой.
pub enum Outcome {
    Accepted(Option<i64>),
    /// `permanent` — повтор не поможет: тело не принято (400 / 413 / 422)
    Failed { error: String, permanent: bool },
}

/// Отправка с таймаутом HTTP-клиента (10 с). 401 (неверный ключ) и 429 / 5xx / сеть — повторяемые: после исправления
/// ключа в `.env` очередь дойдёт сама; 400 / 413 / 422 — постоянные.
pub async fn send(http: &reqwest::Client, url: &str, key: &str, body: &Value) -> Outcome {
    let resp = match http.post(url).header("X-Site-Key", key).json(body).send().await {
        Ok(r) => r,
        Err(e) => return Outcome::Failed { error: e.to_string(), permanent: false },
    };
    let status = resp.status();
    let text = resp.text().await.unwrap_or_default();
    let json: Value = serde_json::from_str(&text).unwrap_or(Value::Null);
    if status.is_success() && json.get("ok").and_then(Value::as_bool) == Some(true) {
        return Outcome::Accepted(json.get("id").and_then(Value::as_i64));
    }
    let reason = json.get("error").and_then(Value::as_str).map(str::to_string).unwrap_or_else(|| text.chars().take(200).collect());
    Outcome::Failed { error: format!("http {}: {reason}", status.as_u16()), permanent: matches!(status.as_u16(), 400 | 413 | 422) }
}
