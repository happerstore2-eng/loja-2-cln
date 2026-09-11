/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Heading, Html, Img, Preview, Text, Section, Hr, Button } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'Panthari'
const LOGO_URL = 'https://qxbdvukdezmcsonsstre.supabase.co/storage/v1/object/public/email-assets/logo-black.png'

interface OrderConfirmationProps {
  orderNumber?: string
  customerName?: string
  items?: Array<{ name: string; variant?: string; quantity: number; price: string; image?: string }>
  total?: string
  currency?: string
  trackingUrl?: string
}

const OrderConfirmationEmail = ({ orderNumber = 'PTH-00000', customerName, items = [], total = '0.00', currency = 'USD', trackingUrl }: OrderConfirmationProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Order {orderNumber} confirmed</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={logoWrap}>
          <Img src={LOGO_URL} alt={SITE_NAME} width="140" height="auto" style={logo} />
        </Section>

        <Heading style={h1}>Order confirmed</Heading>
        <Text style={text}>{customerName ? `Hi ${customerName},` : 'Hi there,'}</Text>
        <Text style={text}>
          Thank you for your purchase. Your order <strong style={strong}>{orderNumber}</strong> has been received and is now being prepared.
        </Text>

        <Section style={card}>
          <Text style={sectionTitle}>Your order</Text>
          {items.map((item, i) => (
            <Section key={i} style={itemRow}>
              {item.image && (
                <Img src={item.image} alt={item.name} width="180" height="auto" style={itemImage} />
              )}
              <Text style={itemName}>{item.name}{item.variant ? ` — ${item.variant}` : ''}</Text>
              <Text style={itemDetail}>Qty {item.quantity} · {currency} {item.price}</Text>
            </Section>
          ))}
          <Hr style={divider} />
          <Text style={totalText}>Total · {currency} {total}</Text>
        </Section>

        {trackingUrl && (
          <Section style={ctaSection}>
            <Button style={button} href={trackingUrl}>Track my order</Button>
          </Section>
        )}

        <Text style={text}>
          We will email you again as soon as your parcel is on its way, with the tracking code included.
        </Text>

        <Hr style={footerDivider} />
        <Text style={footer}>Team {SITE_NAME}</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: OrderConfirmationEmail,
  subject: (data: Record<string, any>) => `Order ${data.orderNumber || ''} confirmed`,
  displayName: 'Order confirmation',
  previewData: {
    orderNumber: 'PTH-1005',
    customerName: 'John',
    items: [
      { name: 'Chanel 25 Mini - Black', quantity: 1, price: '249.00', image: 'https://panthari-oficial.com/__l5e/assets-v1/c9968419-487a-4921-933a-31343f9b1d7d/chanel25mini-black-nobg.png' },
    ],
    total: '249.00',
    currency: 'USD',
    trackingUrl: 'https://panthari-oficial.com/tracking',
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: "'Inter', Helvetica, Arial, sans-serif" }
const container = { backgroundColor: '#ffffff', padding: '40px 28px', maxWidth: '560px' }
const logoWrap = { textAlign: 'center' as const, margin: '0 0 32px' }
const logo = { margin: '0 auto', display: 'block' }
const h1 = { fontSize: '22px', fontWeight: 'bold' as const, color: '#111111', margin: '0 0 20px', textAlign: 'center' as const, letterSpacing: '-0.4px' }
const text = { fontSize: '15px', color: '#4b4d52', lineHeight: '1.65', margin: '0 0 18px' }
const strong = { color: '#111111' }
const sectionTitle = { fontSize: '11px', fontWeight: 'bold' as const, color: '#111111', letterSpacing: '2px', margin: '0 0 16px', textTransform: 'uppercase' as const, textAlign: 'center' as const }
const card = { backgroundColor: '#ffffff', border: '1px solid #ececec', borderRadius: '14px', padding: '24px', margin: '8px 0 26px' }
const itemRow = { margin: '0 0 12px', textAlign: 'center' as const }
const itemImage = { display: 'block', margin: '0 auto 12px', borderRadius: '10px', backgroundColor: '#ffffff' }
const itemName = { fontSize: '15px', fontWeight: '600' as const, color: '#111111', margin: '0 0 4px', textAlign: 'center' as const }
const itemDetail = { fontSize: '13px', color: '#8a8d93', margin: '0', textAlign: 'center' as const }
const divider = { borderColor: '#ececec', margin: '18px 0' }
const totalText = { fontSize: '15px', fontWeight: 'bold' as const, color: '#111111', margin: '0', textAlign: 'center' as const }
const ctaSection = { margin: '0 0 26px', textAlign: 'center' as const }
const button = { backgroundColor: '#111111', color: '#ffffff', fontSize: '13px', borderRadius: '999px', padding: '14px 32px', textDecoration: 'none', fontWeight: 'bold' as const, letterSpacing: '1px', textTransform: 'uppercase' as const }
const footerDivider = { borderColor: '#ececec', margin: '32px 0 16px' }
const footer = { fontSize: '12px', color: '#9a9a9a', margin: '0', textAlign: 'center' as const }
