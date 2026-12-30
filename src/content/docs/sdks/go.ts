import { groupedMethods, NOTES, pascal, type SdkGuide } from './build';

export const GO: SdkGuide = {
  slug: 'sdk-go',
  name: 'Go',
  packageName: 'github.com/mailvoidr/go',
  language: 'go',
  description: 'Send email from Go, test it in the sandbox, and manage audiences and campaigns.',
  intro: ['Works with Go 1.21 and newer. It only uses the standard library, and one client is safe to share between goroutines.'],
  install: { code: 'go get github.com/mailvoidr/go' },
  send: {
    note: NOTES.send,
    code: `package main

import (
	"context"
	"fmt"
	"log"

	mailvoidr "github.com/mailvoidr/go"
)

func main() {
	client, err := mailvoidr.New("") // reads MAILVOIDR_API_KEY
	if err != nil {
		log.Fatal(err)
	}

	email, err := client.Emails.Send(context.Background(), &mailvoidr.SendEmailParams{
		From:       "Acme <hello@yourdomain.com>",
		To:         []string{"riya@example.com"}, // up to 50 people
		Subject:    "Welcome to Acme",
		HTML:       "<h1>Hey Riya</h1>",
		TrackOpens: true,
	})
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(email.ID, email.Status) // "queued"
}`,
  },
  attachments: {
    note: NOTES.attachments,
    code: `pdf, err := os.ReadFile("invoice.pdf")
if err != nil {
	return err
}

email, err := client.Emails.Send(ctx, &mailvoidr.SendEmailParams{
	From:    "hello@yourdomain.com",
	To:      []string{"riya@example.com"},
	Subject: "Your invoice",
	HTML:    "<p>Your invoice is attached.</p>",
	Attachments: []mailvoidr.Attachment{
		{Filename: "invoice.pdf", Content: pdf}, // ContentID: "logo" for a picture in the HTML
	},
})`,
  },
  template: {
    note: NOTES.template,
    code: `email, err := client.Emails.Send(ctx, &mailvoidr.SendEmailParams{
	From:       "hello@yourdomain.com",
	To:         []string{"riya@example.com"},
	TemplateID: "YOUR_TEMPLATE_ID",
	Variables:  map[string]any{"name": "Riya"},
})`,
  },
  status: {
    note: NOTES.status,
    code: `status, err := client.Emails.Get(ctx, email.ID)
if err != nil {
	return err
}

fmt.Println(status.Status)
for _, person := range status.Recipients {
	fmt.Println(person.Address, person.Status)
}`,
  },
  idempotency: {
    note: NOTES.idempotency,
    code: `email, err := client.Emails.Send(ctx, params, mailvoidr.WithIdempotencyKey("welcome-"+userID))`,
  },
  batch: {
    note: NOTES.batch,
    code: `batch, err := client.Emails.SendBatch(ctx, []*mailvoidr.SendEmailParams{
	{From: "hello@yourdomain.com", To: []string{"riya@example.com"}, Subject: "Your receipt, Riya", Text: "Thanks!"},
	{From: "hello@yourdomain.com", To: []string{"sam@example.com"}, Subject: "Your receipt, Sam", Text: "Thanks!"},
}, mailvoidr.WithIdempotencyKey("receipts-march-1"))
if err != nil {
	return err
}

for _, result := range batch.Results {
	if result.Success {
		fmt.Println(result.Index, result.ID)
	} else {
		fmt.Println(result.Index, result.Error)
	}
}`,
  },
  sandbox: {
    note: NOTES.sandbox,
    code: `page, err := client.Sandbox.Messages.List(ctx, &mailvoidr.ListSandboxMessagesParams{
	Search: "Welcome",
	Unread: true,
})
if err != nil {
	return err
}

for _, row := range page.Data {
	message, err := client.Sandbox.Messages.Get(ctx, row.ID)
	if err != nil {
		return err
	}
	fmt.Println(message.Subject, message.HTMLBody)
}

// Next page: pass page.Meta.NextCursor as Cursor. It is empty on the last page.

// Start clean before a test run
deleted, err := client.Sandbox.Messages.Clear(ctx)`,
  },
  newsletter: {
    note: NOTES.newsletter + ' To turn it off, set `DoubleOptIn: mailvoidr.Bool(false)`.',
    code: `audience, err := client.Audiences.Create(ctx, &mailvoidr.CreateAudienceParams{Name: "Newsletter"})
if err != nil {
	return err
}

subscriber, err := client.Audiences.AddSubscriber(ctx, audience.ID, &mailvoidr.AddSubscriberParams{
	Email:     "riya@example.com",
	FirstName: "Riya",
	Tags:      []string{"beta"},
})

campaign, err := client.Campaigns.Create(ctx, &mailvoidr.CreateCampaignParams{
	Name:       "March update",
	AudienceID: audience.ID,
	From:       "news@yourdomain.com",
	Subject:    "What we shipped in March",
	HTML:       "<p>...</p>",
})`,
  },
  errors: {
    note: 'A failed request returns a `*mailvoidr.Error`. `StatusCode` is 0 when there was no answer at all.',
    code: `var apiErr *mailvoidr.Error
if errors.As(err, &apiErr) {
	fmt.Println(apiErr.StatusCode) // 401, 402 (plan limit), 403, 422, 429 ...
	fmt.Println(apiErr.Message)    // what went wrong, in plain words
	fmt.Println(apiErr.Errors)     // map[from:[The from field must be a valid email address.]]
}`,
  },
  options: {
    note: NOTES.retries,
    code: `client, err := mailvoidr.New("mailvoidr_live_...",
	mailvoidr.WithTimeout(10*time.Second), // per attempt, default 30 seconds
	mailvoidr.WithMaxRetries(3),           // default 2
	mailvoidr.WithHTTPClient(myClient),    // optional, for a proxy or custom settings
)`,
  },
  methods: groupedMethods((group, method) => pascal(`${group}.${method}`)),
  repo: 'https://github.com/mailvoidr/go',
};
