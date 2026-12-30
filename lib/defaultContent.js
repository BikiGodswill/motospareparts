// Shown until the owner writes their own text in Admin > Settings.
export const about = (s) => `${s.business_name} is an ${s.category_label.toLowerCase()} in ${s.location}, selling motorcycle and automotive spare parts and accessories.

Markets associated with the business: ${s.markets}.

Browse the catalogue and request a quote on any part. No account is needed.`;

export const faq = (s) => `## Do I need an account?

No. Open any product, choose **Get Quote** and send your details.

## How will you contact me?

By the email address or WhatsApp number you enter.

## Can I ask about a part that is not listed?

Yes. Use the [contact page](/contact) or email ${s.email}.`;

export const privacy = (s) => `## What we collect

When you request a quote or contact us we store your name, email address, phone number and message, along with the product you asked about.

## How we use it

We use it to answer your request. It is stored with our database provider and sent through our email provider. A scrambled form of your IP address and email is used to limit spam.

## Your choices

To have your details corrected or deleted, email ${s.email}.`;

export const terms = (s) => `## Quotes

Product listings and prices are information to help you enquire. Sending a quote request is not an order or a purchase.

## Accuracy

Check compatibility and availability with us before buying.

## Contact

Questions about these terms: ${s.email}.`;
