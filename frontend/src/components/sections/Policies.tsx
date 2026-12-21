import { createContext, useContext, type ReactNode } from 'react'
import { checkout } from '../../config/site'
import { contactLinks, policyLinks } from '../../data/navigation'
import { policy } from '../../data/policies'
import { usePolicySections } from '../../hooks/usePolicySections'
import type { PolicyValueKey } from '../../types/policy'
import { formatRwf } from '../../utils/format'
import { PolicyToc } from '../ui/PolicyToc'
import styles from './Policies.module.css'

/*
  THE POLICIES PAGE
  The wording lives here; the details (days, email, phone, legal name…) come from
  src/data/policies.ts. While `draft` is true there, a banner shows, the values listed
  in `confirm` are highlighted, and the notes still to settle (yellow) are visible.
*/

type ValueKey = PolicyValueKey | 'shipFee'

const confirmList: readonly string[] = policy.confirm

/** The delivery fee shown in the text: Mugikari's, or the one in config/site.ts until it loads. */
const ShippingFee = createContext(checkout.shippingRwf)

/** A detail from data/policies.ts, highlighted while it still needs confirming. */
function Value({ name }: { name: ValueKey }) {
  const shippingFee = useContext(ShippingFee)
  const text = name === 'shipFee' ? formatRwf(shippingFee) : policy[name]
  const unconfirmed = policy.draft && confirmList.includes(name)
  return <span className={unconfirmed ? styles.todo : undefined}>{text}</span>
}

/** A note for you, shown only while the page is a draft. */
function Todo({ children, block = false }: { children: ReactNode; block?: boolean }) {
  if (!policy.draft) return null
  const mark = <mark className={styles.todo}>{children}</mark>
  return block ? <p>{mark}</p> : <span> {mark}</span>
}

const [terms, shipping, returns, privacy] = policyLinks

interface PoliciesProps {
  /** the address hash, e.g. "#returns", to jump to that section */
  hash: string
  /** delivery fee from Mugikari, in RWF */
  shippingFee: number
}

/** The policies page, with Mugikari's delivery fee in its text. */
export function Policies({ hash, shippingFee }: PoliciesProps) {
  return (
    <ShippingFee value={shippingFee}>
      <PoliciesPage hash={hash} />
    </ShippingFee>
  )
}

function PoliciesPage({ hash }: { hash: string }) {
  const { pageRef, tocRef, active } = usePolicySections(hash)

  return (
    <section ref={pageRef} className={styles.page} id="policies" aria-label="Policies">
      <div className={styles.wrap}>
        <PolicyToc ref={tocRef} active={active} />
        <article className={styles.doc}>
          <h1>Policies</h1>
          <p className={styles.updated}>
            Last updated <Value name="updated" />
          </p>
          {policy.draft && (
            <div className={styles.banner}>
              Draft: this page is a starting point, not legal advice. The highlighted details still need your
              confirmation, and a Rwandan lawyer should read it before launch. Set draft to false in
              src/data/policies.ts when it is final.
            </div>
          )}

          <section id={terms.sectionId} data-h={terms.href}>
            <h2>Terms of sale</h2>
            <p>These terms apply to every order placed on this website. By placing an order you agree to them.</p>
            <h3>Who we are</h3>
            <p>
              IBURURU is a clothing brand based in Kigali, Rwanda.
              {policy.legalName ? (
                <span>
                  {' '}
                  Registered as <Value name="legalName" />.
                </span>
              ) : (
                <Todo>Add your registered business name and tax number in legalName (src/data/policies.ts).</Todo>
              )}
            </p>
            <h3>Prices</h3>
            <p>
              All prices are in Rwandan francs (rwf). Delivery is added at checkout, and the total you see before
              you pay is the total you pay.
              <Todo>Say here whether prices include VAT.</Todo>
            </p>
            <h3>Orders</h3>
            <p>
              Placing an order is an offer to buy. It becomes a confirmed order when we have received your payment
              and sent you a confirmation by email. Our pieces are made in small quantities, so if an item turns
              out to be unavailable after you have paid, we will tell you and refund you in full. If we cannot
              fulfil an order for another reason, such as a pricing error, we may cancel it and refund you in full.
            </p>
            <h3>Payment</h3>
            <p>
              You pay online at checkout, by mobile money or by card. Payments are handled by our payment
              provider. We do not see or store your card number or your mobile money PIN. If a payment fails, the
              order is not placed.
            </p>
            <h3>Colors and sizing</h3>
            <p>
              We do our best to show colors accurately, but screens differ, so a piece can look slightly different
              in person. Each piece lists its sizes and fit.
            </p>
            <h3>Cancelling an order</h3>
            <p>
              Write to us as soon as you can. If your order has not been sent yet, we will cancel it and refund
              you. Once it has been sent, our returns policy applies.
            </p>
            <h3>Governing law</h3>
            <p>These terms are governed by the laws of Rwanda.</p>
            <h3>Changes</h3>
            <p>
              We may update these terms. The date at the top shows the latest version, and the version in place
              when you ordered applies to your order.
            </p>
          </section>

          <section id={shipping.sectionId} data-h={shipping.href}>
            <h2>Shipping</h2>
            <p>
              We deliver anywhere in Rwanda for a flat rate of <Value name="shipFee" />. The fee is added at
              checkout. We do not ship outside Rwanda yet.
            </p>
            <p>
              Delivery usually takes <Value name="deliveryDays" /> after your payment is confirmed. We will message
              you when your order is on its way.
            </p>
            <h3>Delivery details</h3>
            <p>
              Please give a full delivery address (your district, your sector and a street, house number or
              landmark) and a phone number that works. The delivery person will call you on arrival. If we cannot
              reach you, we will contact you to arrange another delivery, and an extra delivery fee may apply.
            </p>
            <h3>Late or missing orders</h3>
            <p>
              If your order has not arrived within the delivery time, write to us with your order number and we
              will find out where it is.
            </p>
            <h3>Damaged on arrival</h3>
            <p>
              Check your parcel when it arrives. If something is damaged, take a photo and contact us within{' '}
              <Value name="faultyDays" /> days. See Returns below.
            </p>
          </section>

          <section id={returns.sectionId} data-h={returns.href}>
            <h2>Returns and exchanges</h2>
            <p>
              We want you to love what you ordered. If it is not right, you can return it within{' '}
              <Value name="returnDays" /> days of delivery.
            </p>
            <h3>What can be returned</h3>
            <p>
              Items must be unworn, unwashed and in their original condition, with any labels still attached.
              <Todo>List anything that cannot be returned, such as final-sale pieces or prints.</Todo>
            </p>
            <h3>How to return an item</h3>
            <ol>
              <li>Write to us by email or on WhatsApp with your order number and the item you are returning.</li>
              <li>We will reply with the address to send it to.</li>
              <li>
                Send the item back. You pay for the return delivery, unless the item is faulty or we sent the wrong
                one.
                <Todo>Confirm who pays for return delivery.</Todo>
              </li>
            </ol>
            <h3>Exchanges</h3>
            <p>
              If a size does not fit, we will exchange it for another size when it is in stock. Because our pieces
              are made in limited quantities, we cannot always promise a replacement. If we cannot exchange it, we
              will refund you.
            </p>
            <h3>Refunds</h3>
            <p>
              Once we have received and checked your return, we will refund the price of the item to the payment
              method you used (mobile money or card) within <Value name="refundDays" /> days. Delivery fees are
              refunded only if the item was faulty or the wrong one.
            </p>
            <h3>Faulty or wrong items</h3>
            <p>
              If you receive a faulty or incorrect piece, contact us within <Value name="faultyDays" /> days of
              delivery, with photos. We will replace it or refund you, and we pay for the return delivery.
            </p>
          </section>

          <section id={privacy.sectionId} data-h={privacy.href}>
            <h2>Privacy</h2>
            <p>
              We respect your privacy. We handle your personal data in accordance with Rwanda&rsquo;s Law No.
              058/2021 of 13/10/2021 relating to the protection of personal data and privacy. This page explains
              what we collect and why.
            </p>
            <Todo block>
              Check with a lawyer whether you must register with the National Cyber Security Authority (NCSA) as a
              data controller, and where your sign-up and order data is stored. The law restricts storing personal
              data outside Rwanda without NCSA authorisation, which matters for form, email and hosting services.
            </Todo>
            <h3>What we collect</h3>
            <ul>
              <li>When you join the list: your email address.</li>
              <li>
                When you order: your name, email, phone number, delivery address and notes, the items you ordered,
                your payment method, and the mobile money number if you use one.
              </li>
              <li>
                In your browser: your cart, the details you type at checkout and your light or dark setting are
                saved on your own device so you do not have to type them again. We do not use advertising or
                tracking cookies.
                <Todo>Update this if you add analytics.</Todo>
              </li>
            </ul>
            <h3>Why we use it</h3>
            <ul>
              <li>To take payment, prepare and deliver your order, and contact you about it.</li>
              <li>
                To send you news of new drops, only if you joined the list or ticked the box at checkout. You can
                unsubscribe at any time.
              </li>
              <li>To keep the records we are required to keep, and to protect the site from fraud and misuse.</li>
            </ul>
            <h3>Who we share it with</h3>
            <p>
              Only the people who help us run your order: our payment provider (to process your payment), our
              delivery partners (your name, phone number and address), and our website and email services. We never
              sell your data.
              <Todo>Name your payment provider, delivery partner and services, and say where they store data.</Todo>
            </p>
            <h3>How long we keep it</h3>
            <p>
              We keep order records for as long as we need them to run the business and to meet legal and tax
              duties.
              <Todo>Say how long, for example 5 years.</Todo> Email-list addresses are kept until you unsubscribe.
            </p>
            <h3>Your rights</h3>
            <p>
              You can ask us to show you the data we hold about you, to correct it, to delete it, or to stop using
              it for marketing. Write to us at{' '}
              <a href={contactLinks.email.href}>
                <Value name="email" />
              </a>{' '}
              and we will reply. If you are not happy with how we handle your data, you can also complain to
              Rwanda&rsquo;s National Cyber Security Authority (NCSA).
            </p>
            <h3>Children</h3>
            <p>
              Our website is not meant for children under 16. If you are under 16, please ask a parent or guardian
              to order for you.
            </p>
            <h3>Security</h3>
            <p>
              We use secure payment providers and keep your details only where they are needed. No system is
              perfectly secure. If a breach affects your data, we will tell you and the authorities as the law
              requires.
            </p>
          </section>

          <section id="p-contact" data-h={privacy.href}>
            <h2>Contact</h2>
            <p>Questions about an order, a return or your data? Write to us.</p>
            <ul>
              <li>
                Email:{' '}
                <a href={contactLinks.email.href}>
                  <Value name="email" />
                </a>
              </li>
              <li>
                WhatsApp:{' '}
                <a href={contactLinks.whatsapp.href} target="_blank" rel="noopener">
                  <Value name="phone" />
                </a>
              </li>
              <li>
                Instagram:{' '}
                <a href={contactLinks.instagram.href} target="_blank" rel="noopener">
                  <Value name="instagram" />
                </a>
              </li>
              <li>Kigali, Rwanda</li>
            </ul>
          </section>
        </article>
      </div>
    </section>
  )
}
