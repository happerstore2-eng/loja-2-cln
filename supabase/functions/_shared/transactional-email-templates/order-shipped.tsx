/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Html, Img, Preview, Text, Section, Hr } from 'npm:@react-email/components@0.0.22'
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
  productName?: string
  productImage?: string
}

const OrderShippedEmail = ({ orderNumber = 'PTH-00000', customerName, trackingCode, siteTrackingUrl, productName, productImage }: Props) => {
  const trackHref = siteTrackingUrl ||
    (trackingCode ? `${SITE_TRACKING_URL}?nums=${encodeURIComponent(trackingCode)}` : SITE_TRACKING_URL)

  return (
    <Html lang="en" dir="ltr">
      <Head />
      <Preview>Order {orderNumber} has shipped</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={logoWrap}>
            <Img src={LOGO_URL} alt={SITE_NAME} width="140" height="auto" style={logo} />
          </Section>

          <Heading style={h1}>Your order has shipped</Heading>
          <Text style={text}>{customerName ? `Hi ${customerName},` : 'Hi there,'}</Text>
          <Text style={text}>
            Order <strong style={strong}>{orderNumber}</strong> is on its way to you.
          </Text>

          {(productImage || productName) && (
            <Section style={card}>
              {productImage && <Img src={productImage} alt={productName || SITE_NAME} width="180" height="auto" style={productImg} />}
              {productName && <Text style={productNameStyle}>{productName}</Text>}
            </Section>
          )}

          {trackingCode && (
            <Section style={card}>
              <Text style={trackingLabel}>Tracking code</Text>
              <Text style={trackingCodeStyle}>{trackingCode}</Text>
            </Section>
          )}

          <Section style={ctaSection}>
            <Button style={button} href={trackHref}>Track my order</Button>
          </Section>

          <Text style={text}>Tracking updates can take up to 48 hours to appear after dispatch.</Text>

          <Hr style={footerDivider} />
          <Text style={footer}>Team {SITE_NAME}</Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: OrderShippedEmail,
  subject: (data: Record<string, any>) => `Order ${data.orderNumber || ''} has shipped`,
  displayName: 'Order shipped',
  previewData: {
    orderNumber: 'PTH-1005',
    customerName: 'John',
    trackingCode: 'SDH0100193355',
    siteTrackingUrl: 'https://panthari-oficial.com/tracking?nums=SDH0100193355',
    productName: 'Chanel 25 Mini - Black',
    productImage: 'https://panthari-oficial.com/__l5e/assets-v1/c9968419-487a-4921-933a-31343f9b1d7d/chanel25mini-black-nobg.png',
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: "'Inter', Helvetica, Arial, sans-serif" }
const container = { backgroundColor: '#ffffff', padding: '40px 28px', maxWidth: '560px' }
const logoWrap = { textAlign: 'center' as const, margin: '0 0 32px' }
const logo = { margin: '0 auto', display: 'block' }
const h1 = { fontSize: '22px', fontWeight: 'bold' as const, color: '#111111', margin: '0 0 20px', textAlign: 'center' as const, letterSpacing: '-0.4px' }
const text = { fontSize: '15px', color: '#4b4d52', lineHeight: '1.65', margin: '0 0 18px' }
const strong = { color: '#111111' }
const card = { backgroundColor: '#ffffff', border: '1px solid #ececec', borderRadius: '14px', padding: '24px', margin: '0 0 22px', textAlign: 'center' as const }
const productImg = { display: 'block', margin: '0 auto 12px', borderRadius: '10px', backgroundColor: '#ffffff' }
const productNameStyle = { fontSize: '15px', fontWeight: '600' as const, color: '#111111', margin: '0', textAlign: 'center' as const }
const trackingLabel = { fontSize: '11px', color: '#8a8d93', letterSpacing: '2px', margin: '0 0 8px', textTransform: 'uppercase' as const }
const trackingCodeStyle = { fontSize: '20px', fontWeight: 'bold' as const, color: '#111111', margin: '0', letterSpacing: '2px' }
const ctaSection = { margin: '0 0 22px', textAlign: 'center' as const }
const button = { backgroundColor: '#111111', color: '#ffffff', fontSize: '13px', borderRadius: '999px', padding: '14px 32px', textDecoration: 'none', fontWeight: 'bold' as const, letterSpacing: '1px', textTransform: 'uppercase' as const }
const footerDivider = { borderColor: '#ececec', margin: '32px 0 16px' }
const footer = { fontSize: '12px', color: '#9a9a9a', margin: '0', textAlign: 'center' as const }
