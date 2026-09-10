/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Html, Img, Link, Preview, Text, Section } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'Panthari'
const LOGO_URL = 'https://qxbdvukdezmcsonsstre.supabase.co/storage/v1/object/public/email-assets/logo-black.png'
const SITE_TRACKING_URL = 'https://panthari-oficial.com/tracking'

interface Props {
  orderNumber?: string
  customerName?: string
  trackingCode?: string
  trackingUrl?: string
  siteTrackingUrl?: string
}

const OrderShippedEmail = ({ orderNumber = 'PTH-00000', customerName, trackingCode, trackingUrl, siteTrackingUrl }: Props) => {
  const trackHref = siteTrackingUrl ||
    (trackingCode ? `${SITE_TRACKING_URL}?nums=${encodeURIComponent(trackingCode)}` : SITE_TRACKING_URL)

  return (
    <Html lang="en" dir="ltr">
      <Head />
      <Preview>Order {orderNumber} has been shipped! 🚀</Preview>
      <Body style={main}>
        <Container style={container}>
          <Img src={LOGO_URL} alt="Panthari" width="160" height="auto" style={logo} />
          <Heading style={h1}>Order Shipped! 🚀</Heading>
          <Text style={text}>{customerName ? `Hey ${customerName},` : 'Hey there,'}</Text>
          <Text style={text}>Your order <strong>{orderNumber}</strong> has been dispatched and handed to the carrier.</Text>
          {trackingCode && (
            <Section style={trackingSection}>
              <Text style={trackingLabel}>TRACKING CODE</Text>
              <Text style={trackingCodeStyle}>{trackingCode}</Text>
            </Section>
          )}
          <Section style={stepsSection}>
            <Text style={stepDone}>✅ Order confirmed &amp; prepared</Text>
            <Text style={stepDone}>✅ Quality inspection passed</Text>
            <Text style={stepDone}>✅ Packed &amp; sealed</Text>
            <Text style={stepActive}>🔄 Handed to carrier</Text>
            <Text style={stepPending}>⬜ In transit</Text>
            <Text style={stepPending}>⬜ Customs clearance</Text>
            <Text style={stepPending}>⬜ Out for delivery</Text>
          </Section>

          <Section style={ctaSection}>
            <Button style={button} href={trackHref}>Track My Order</Button>
          </Section>

          {trackingUrl && (
            <Text style={smallText}>
              Prefer the carrier page? <Link href={trackingUrl} style={link}>Open carrier tracking</Link>
            </Text>
          )}

          <Text style={text}>We'll keep you updated as your order progresses.</Text>
          <Text style={footer}>Team {SITE_NAME} · pantharisports.com</Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: OrderShippedEmail,
  subject: (data: Record<string, any>) => `Order ${data.orderNumber || ''} has been shipped!`,
  displayName: 'Order shipped',
  previewData: {
    orderNumber: 'PTH-29481',
    customerName: 'John',
    trackingCode: 'PTH29481US',
    trackingUrl: 'https://www.17track.net/en/track?nums=PTH29481US',
    siteTrackingUrl: 'https://panthari-oficial.com/tracking?nums=PTH29481US',
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: "'Inter', Arial, sans-serif" }
const container = { padding: '40px 25px' }
const logo = { margin: '0 0 30px' }
const h1 = { fontSize: '20px', fontWeight: 'bold' as const, color: '#000000', margin: '0 0 20px' }
const text = { fontSize: '14px', color: '#55575d', lineHeight: '1.6', margin: '0 0 20px' }
const smallText = { fontSize: '12px', color: '#888888', lineHeight: '1.6', margin: '14px 0 20px' }
const link = { color: '#000000', textDecoration: 'underline' }
const trackingSection = { backgroundColor: '#000000', borderRadius: '12px', padding: '20px', margin: '0 0 25px', textAlign: 'center' as const }
const trackingLabel = { fontSize: '10px', color: '#999999', letterSpacing: '2px', margin: '0 0 8px', textTransform: 'uppercase' as const }
const trackingCodeStyle = { fontSize: '20px', fontWeight: 'bold' as const, color: '#ffffff', margin: '0', letterSpacing: '3px' }
const stepsSection = { backgroundColor: '#f9f9f9', borderRadius: '12px', padding: '20px', margin: '0 0 25px' }
const stepDone = { fontSize: '14px', color: '#22c55e', margin: '0 0 8px' }
const stepActive = { fontSize: '14px', color: '#000000', fontWeight: 'bold' as const, margin: '0 0 8px' }
const stepPending = { fontSize: '14px', color: '#cccccc', margin: '0 0 8px' }
const ctaSection = { margin: '0 0 10px' }
const button = { backgroundColor: '#000000', color: '#ffffff', fontSize: '13px', borderRadius: '12px', padding: '14px 28px', textDecoration: 'none', fontWeight: 'bold' as const, letterSpacing: '1px', textTransform: 'uppercase' as const }
const footer = { fontSize: '12px', color: '#999999', margin: '30px 0 0' }
