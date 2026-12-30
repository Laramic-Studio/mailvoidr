import { groupedMethods, NOTES, snake, type SdkGuide } from './build';

export const RUST: SdkGuide = {
  slug: 'sdk-rust',
  name: 'Rust',
  packageName: 'mailvoidr',
  language: 'rust',
  description: 'Send email from async Rust, test it in the sandbox, and manage audiences and campaigns.',
  intro: ['It is async and runs on Tokio. Cloning the client is cheap, so you can share it across tasks.'],
  install: { code: 'cargo add mailvoidr\ncargo add tokio --features macros,rt-multi-thread' },
  whileUnavailable: {
    title: 'Not on crates.io yet',
    body: 'The crate is on its way. Until then, install it from GitHub with the command below.',
    code: 'cargo add mailvoidr --git https://github.com/mailvoidr/rust',
  },
  send: {
    note: NOTES.send,
    code: `use mailvoidr::{Client, SendEmail};

#[tokio::main]
async fn main() -> mailvoidr::Result<()> {
    let mailvoidr = Client::from_env()?; // reads MAILVOIDR_API_KEY

    let email = SendEmail::new("Acme <hello@yourdomain.com>", ["riya@example.com"]) // up to 50 people
        .subject("Welcome to Acme")
        .html("<h1>Hey Riya</h1>")
        .track_opens(true);

    let sent = mailvoidr.emails().send(&email).await?;
    println!("{} {}", sent.id, sent.status); // "queued"
    Ok(())
}`,
  },
  attachments: {
    note: NOTES.attachments,
    code: `use mailvoidr::Attachment;

let email = SendEmail::new("hello@yourdomain.com", ["riya@example.com"])
    .subject("Your invoice")
    .html(r#"<img src="cid:logo"><p>Your invoice is attached.</p>"#)
    .attachment(Attachment::new("invoice.pdf", std::fs::read("invoice.pdf")?))
    .attachment(Attachment::new("logo.png", std::fs::read("logo.png")?).content_id("logo"));
mailvoidr.emails().send(&email).await?;`,
  },
  template: {
    note: NOTES.template,
    code: `let email = SendEmail::new("hello@yourdomain.com", ["riya@example.com"])
    .template_id("YOUR_TEMPLATE_ID")
    .variable("name", "Riya");

mailvoidr.emails().send(&email).await?;`,
  },
  status: {
    note: NOTES.status,
    code: `let status = mailvoidr.emails().get(&sent.id).await?;

println!("{}", status.status);
for person in &status.recipients {
    println!("{} {}", person.address, person.status);
}`,
  },
  idempotency: {
    note: NOTES.idempotency,
    code: `mailvoidr.emails().send_with_key(&email, "welcome-42").await?;`,
  },
  batch: {
    note: NOTES.batch,
    code: `let emails = [
    SendEmail::new("hello@yourdomain.com", ["riya@example.com"]).subject("Your receipt, Riya").text("Thanks!"),
    SendEmail::new("hello@yourdomain.com", ["sam@example.com"]).subject("Your receipt, Sam").text("Thanks!"),
];
let batch = mailvoidr.emails().send_batch_with_key(&emails, "receipts-march-1").await?;

for result in &batch.results {
    if result.success {
        println!("{} {:?}", result.index, result.id);
    } else {
        println!("{} {:?}", result.index, result.error);
    }
}`,
  },
  sandbox: {
    note: NOTES.sandbox,
    code: `use mailvoidr::ListSandboxMessages;

let messages = mailvoidr.sandbox().messages();
let page = messages
    .list(&ListSandboxMessages {
        search: Some("Welcome".into()),
        unread: true,
        ..Default::default()
    })
    .await?;

for row in &page.data {
    let message = messages.get(&row.id).await?;
    println!("{:?} {:?}", message.subject, message.html_body);
}

// Next page: pass page.meta.next_cursor as cursor. It is None on the last page.

// Start clean before a test run
messages.clear().await?;`,
  },
  newsletter: {
    note: NOTES.newsletter,
    code: `use mailvoidr::{AddSubscriber, CreateAudience, CreateCampaign};

let audience = mailvoidr.audiences().create(&CreateAudience::new("Newsletter")).await?;

let riya = AddSubscriber::new("riya@example.com").first_name("Riya").tags(["beta"]);
mailvoidr.audiences().add_subscriber(&audience.id, &riya).await?;

let campaign = CreateCampaign::new("March update")
    .audience_id(&audience.id)
    .from("news@yourdomain.com")
    .subject("What we shipped in March")
    .html("<p>...</p>");
mailvoidr.campaigns().create(&campaign).await?;`,
  },
  errors: {
    note: 'A rejected request returns `Error::Api`. Timeouts and connection problems have their own variants.',
    code: `use mailvoidr::Error;

match mailvoidr.emails().send(&email).await {
    Ok(sent) => println!("{}", sent.id),
    // status is 401, 402 (plan limit), 403, 422, 429 ...
    Err(Error::Api { status, message, errors, .. }) => eprintln!("{status} {message} {errors:?}"),
    Err(other) => eprintln!("{other}"),
}`,
  },
  options: {
    note: NOTES.retries,
    code: `use std::time::Duration;

let mailvoidr = Client::builder("mailvoidr_live_...")
    .timeout(Duration::from_secs(10)) // per attempt, default 30 seconds
    .max_retries(3)                   // default 2
    .build()?;`,
  },
  methods: groupedMethods((group, method) => `${group.replace('.', '().')}().${snake(method)}()`),
  repo: 'https://github.com/mailvoidr/rust',
};
