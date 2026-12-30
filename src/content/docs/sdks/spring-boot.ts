import { code } from '@/content/docs/builders';
import { NOTES, type SdkGuide } from './build';

export const SPRING_BOOT: SdkGuide = {
  slug: 'sdk-spring-boot',
  name: 'Spring Boot',
  packageName: 'com.mailvoidr:mailvoidr-spring-boot-starter',
  language: 'java',
  description: 'Add a ready-made Mailvoidr client to your Spring Boot app: send email, test it in the sandbox, and manage audiences.',
  intro: ['Works with Java 17 and newer, and Spring Boot 3.2 and newer.', 'Once your API key is set, you can inject `MailvoidrClient` anywhere.'],
  install: {
    language: 'xml',
    note: 'With Gradle, use `implementation("com.mailvoidr:mailvoidr-spring-boot-starter:0.2.0")`.',
    code: `<dependency>
    <groupId>com.mailvoidr</groupId>
    <artifactId>mailvoidr-spring-boot-starter</artifactId>
    <version>0.2.0</version>
</dependency>`,
  },
  whileUnavailable: {
    title: 'Version 0.2.0 is coming to Maven Central',
    body: 'Do not use version 0.1.0: it throws an error after every send, even though the email goes out. Until 0.2.0 is on Maven Central, run the steps below to add it to your own machine.',
    code: `git clone https://github.com/mailvoidr/springboot.git
cd springboot && ./mvnw install`,
  },
  setup: {
    note: 'In `application.yml`. The default sender is used when an email has no `from`.',
    language: 'yaml',
    code: `mailvoidr:
  api-key: \${MAILVOIDR_API_KEY}
  from-address: hello@yourdomain.com
  from-name: Acme`,
  },
  send: {
    note: NOTES.send,
    code: `import com.mailvoidr.springboot.MailvoidrClient;
import com.mailvoidr.springboot.model.SendEmailRequest;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class WelcomeService {
    private final MailvoidrClient mailvoidr;

    public WelcomeService(MailvoidrClient mailvoidr) {
        this.mailvoidr = mailvoidr;
    }

    public String sendWelcome(String to) {
        var email = mailvoidr.send(SendEmailRequest.builder()
                .to(List.of(to)) // up to 50 people
                .subject("Welcome to Acme")
                .html("<h1>Hey there</h1>")
                .trackOpens(true)
                .build());

        return email.id(); // email.status() is "queued"
    }
}`,
  },
  attachments: {
    note: NOTES.attachments,
    code: `import com.mailvoidr.springboot.model.Attachment;

byte[] pdf = Files.readAllBytes(Path.of("invoice.pdf"));
byte[] logo = Files.readAllBytes(Path.of("logo.png"));

mailvoidr.send(SendEmailRequest.builder()
        .to(List.of("riya@example.com"))
        .subject("Your invoice")
        .html("<img src='cid:logo'><p>Your invoice is attached.</p>")
        .attachments(List.of(
                new Attachment("invoice.pdf", pdf),
                new Attachment("logo.png", logo, "image/png", "logo")
        ))
        .build());`,
  },
  template: {
    note: NOTES.template,
    code: `mailvoidr.send(SendEmailRequest.builder()
        .to(List.of("riya@example.com"))
        .templateId("YOUR_TEMPLATE_ID")
        .variables(Map.of("name", "Riya"))
        .build());`,
  },
  status: {
    note: NOTES.status,
    code: `var status = mailvoidr.getSend(emailId);

System.out.println(status.status());
for (var person : status.recipients()) {
    System.out.println(person.address() + " " + person.status());
}`,
  },
  idempotency: {
    note: NOTES.idempotency,
    code: `mailvoidr.send(request, "welcome-" + userId);`,
  },
  batch: {
    note: NOTES.batch,
    code: `var batch = mailvoidr.sendBatch(List.of(
        SendEmailRequest.builder().to(List.of("riya@example.com")).subject("Your receipt, Riya").text("Thanks!").build(),
        SendEmailRequest.builder().to(List.of("sam@example.com")).subject("Your receipt, Sam").text("Thanks!").build()
), "receipts-march-1");

for (var result : batch.results()) {
    System.out.println(result.index() + " " + (result.success() ? result.id() : result.error()));
}`,
  },
  extras: [
    code(
      'sendgrid',
      'Moving from SendGrid',
      'java',
      `import com.mailvoidr.springboot.adapter.SendGridEmailAdapter;

SendEmailRequest request = SendGridEmailAdapter.toSendEmailRequest(sendGridPayload);
mailvoidr.send(request);`,
      'If your app already builds SendGrid v3 requests, convert them instead of rewriting them. Convert one `personalizations` entry at a time: several entries become one email, and everyone in `to` can see each other.',
    ),
  ],
  sandbox: {
    note: NOTES.sandbox,
    code: `// search, unread only, cursor
var page = mailvoidr.messages("Welcome", true, null);

for (var row : page.data()) {
    var message = mailvoidr.message(row.id());
    System.out.println(message.subject() + " " + message.htmlBody());
}

// Next page
mailvoidr.messages("Welcome", true, page.meta().nextCursor());

// Start clean before a test run
mailvoidr.clearMessages();`,
  },
  newsletter: {
    note: NOTES.newsletter,
    code: `var audience = mailvoidr.createAudience(Map.of("name", "Newsletter"));
var audienceId = (String) audience.get("id");

mailvoidr.addSubscriber(audienceId, Map.of(
        "email", "riya@example.com",
        "first_name", "Riya",
        "tags", List.of("beta")));

mailvoidr.createCampaign(Map.of(
        "name", "March update",
        "audience_id", audienceId,
        "from", "news@yourdomain.com",
        "subject", "What we shipped in March",
        "html", "<p>...</p>"));`,
  },
  errors: {
    note: 'A failed request throws a `MailvoidrException`. `getStatusCode()` is null when there was no answer at all.',
    code: `import com.mailvoidr.springboot.exception.MailvoidrException;

try {
    mailvoidr.send(request);
} catch (MailvoidrException e) {
    System.out.println(e.getStatusCode()); // 401, 402 (plan limit), 403, 422, 429 ...
    System.out.println(e.getMessage());    // what went wrong, in plain words
    System.out.println(e.getErrors());     // {from=[The from field must be a valid email address.]}
}`,
  },
  options: {
    note: 'Set these in `application.yml`, or define your own `MailvoidrClient` bean to replace ours. ' + NOTES.retries,
    code: `@Bean
MailvoidrClient mailvoidrClient(MailvoidrProperties properties) {
    properties.setFromName("Acme Billing");
    return new MailvoidrClient(properties);
}`,
  },
  methods: [
    ['send(request)', 'Send an email or a template', 'Any'],
    ['send(request, key)', 'Send with an idempotency key', 'Any'],
    ['sendBatch(requests, key)', 'Send up to 100 separate emails at once', 'Any'],
    ['getSend(id)', 'Delivery status of one email', 'Live'],
    ['createAudience(fields)', 'Create an audience', 'Live'],
    ['addSubscriber(id, fields)', 'Add a person to an audience', 'Live'],
    ['createCampaign(fields)', 'Save a draft campaign', 'Live'],
    ['messages()', 'List and search caught emails', 'Test'],
    ['message(id)', 'One caught email with its content and spam check', 'Test'],
    ['messageRaw(id)', 'Full source of a caught email', 'Test'],
    ['markAllMessagesRead()', 'Mark all caught emails as read', 'Test'],
    ['clearMessages()', 'Delete all caught emails', 'Test'],
  ],
  repo: 'https://github.com/mailvoidr/springboot',
};
