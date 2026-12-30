import { groupedMethods, NOTES, snake, type SdkGuide } from './build';

export const RUBY: SdkGuide = {
  slug: 'sdk-ruby',
  name: 'Ruby',
  packageName: 'mailvoidr',
  language: 'ruby',
  description: 'Send email from Ruby and Rails, test it in the sandbox, and manage audiences and campaigns.',
  intro: [
    'Works with Ruby 3.0 and newer. It has no dependencies, and one client is safe to share between threads.',
    'It calls the API directly. To send your Rails mailers through Mailvoidr, use our SMTP details in ActionMailer.',
  ],
  install: { code: 'bundle add mailvoidr' },
  whileUnavailable: {
    title: 'Not on RubyGems yet',
    body: 'The gem is on its way. Until then, install it from GitHub with the command below.',
    code: 'bundle add mailvoidr --github mailvoidr/ruby',
  },
  send: {
    note: NOTES.send,
    code: `require "mailvoidr"

mailvoidr = Mailvoidr::Client.new # reads MAILVOIDR_API_KEY

email = mailvoidr.emails.send(
  from: "Acme <hello@yourdomain.com>",
  to: "riya@example.com", # or a list, up to 50 people
  subject: "Welcome to Acme",
  html: "<h1>Hey Riya</h1>",
  track_opens: true
)

puts email[:id], email[:status] # "queued"`,
  },
  attachments: {
    note: NOTES.attachments,
    code: `mailvoidr.emails.send(
  from: "hello@yourdomain.com",
  to: "riya@example.com",
  subject: "Your invoice",
  html: '<img src="cid:logo"><p>Your invoice is attached.</p>',
  attachments: [
    # pack("m0") turns the file into base64
    { filename: "invoice.pdf", content: [File.binread("invoice.pdf")].pack("m0") },
    { filename: "logo.png", content: [File.binread("logo.png")].pack("m0"), content_id: "logo" }
  ]
)`,
  },
  template: {
    note: NOTES.template,
    code: `mailvoidr.emails.send(
  from: "hello@yourdomain.com",
  to: "riya@example.com",
  template_id: "YOUR_TEMPLATE_ID",
  variables: { name: "Riya" }
)`,
  },
  status: {
    note: NOTES.status,
    code: `status = mailvoidr.emails.get(email[:id])

puts status[:status]
status[:recipients].each { |person| puts person[:address], person[:status] }`,
  },
  idempotency: {
    note: NOTES.idempotency,
    code: `mailvoidr.emails.send(**message, idempotency_key: "welcome-#{user.id}")`,
  },
  batch: {
    note: NOTES.batch,
    code: `batch = mailvoidr.emails.send_batch(
  [
    { from: "hello@yourdomain.com", to: "riya@example.com", subject: "Your receipt, Riya", text: "Thanks!" },
    { from: "hello@yourdomain.com", to: "sam@example.com", subject: "Your receipt, Sam", text: "Thanks!" }
  ],
  idempotency_key: "receipts-march-1"
)

batch[:results].each do |result|
  puts result[:index], result[:success] ? result[:id] : result[:error]
end`,
  },
  sandbox: {
    note: NOTES.sandbox,
    code: `mailvoidr = Mailvoidr::Client.new("mailvoidr_test_...")

page = mailvoidr.sandbox.messages.list(search: "Welcome", unread: true)
message = mailvoidr.sandbox.messages.get(page[:data][0][:id])
source = mailvoidr.sandbox.messages.raw(page[:data][0][:id])

puts message[:subject], message[:html_body]

# Next page
mailvoidr.sandbox.messages.list(cursor: page[:meta][:next_cursor])

# Start clean before a test run
mailvoidr.sandbox.messages.clear`,
  },
  newsletter: {
    note: NOTES.newsletter,
    code: `audience = mailvoidr.audiences.create(name: "Newsletter")

mailvoidr.audiences.add_subscriber(
  audience[:id],
  email: "riya@example.com",
  first_name: "Riya",
  tags: ["beta"]
)

mailvoidr.campaigns.create(
  name: "March update",
  audience_id: audience[:id],
  from: "news@yourdomain.com",
  subject: "What we shipped in March",
  html: "<p>...</p>"
)`,
  },
  errors: {
    note: 'A failed request raises a `Mailvoidr::Error`. `status` is 0 when there was no answer at all.',
    code: `begin
  mailvoidr.emails.send(**message)
rescue Mailvoidr::Error => e
  puts e.status  # 401, 402 (plan limit), 403, 422, 429 ...
  puts e.message # what went wrong, in plain words
  puts e.errors  # { from: ["The from field must be a valid email address."] }
end`,
  },
  options: {
    note: NOTES.retries,
    code: `mailvoidr = Mailvoidr::Client.new(
  "mailvoidr_live_...",
  timeout: 10,   # seconds, default 30
  max_retries: 3 # default 2
)`,
  },
  methods: groupedMethods((group, method) => `${group}.${snake(method)}`),
  repo: 'https://github.com/mailvoidr/ruby',
};
