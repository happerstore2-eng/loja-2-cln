/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Html, Img, Preview, Text, Section } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'Panthari Sneakers'
const LOGO_URL = 'https://qxbdvukdezmcsonsstre.supabase.co/storage/v1/object/public/email-assets/logo-black.png'

interface Props { orderNumber?: string; customerName?: string; trackingUrl?: string }

const OrderCustomsClearedEmail = ({ orderNumber = 'PTH-00000', customerName, trackingUrl }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Order {orderNumber} cleared customs! 🛃</Preview>
    <Body style={main}>
      <Container style={container}>
        <Img src={LOGO_URL} alt="Panthari Sneakers" width="160" height="auto" style={logo} />
        <Heading style={h1}>Customs Cleared! 🛃</Heading>
        <Text style={text}>{customerName ? `Hey ${customerName},` : 'Hey there,'}</Text>
        <Text style={text}>Your order <strong>{orderNumber}</strong> has successfully cleared customs and is now in your country. It's being routed to the nearest delivery hub.</Text>
        <Section style={highlightSection}>
          <Text style={highlightText}>📍 Your package is now in-country</Text>
        </Section>
        <Text style={text}>This is a major milestone — your sneakers are almost in your hands! You'll receive another update once they're out for delivery.</Text>
        {trackingUrl && <Button style={button} href={trackingUrl}>Track Order</Button>}
        <Text style={footer}>Team {SITE_NAME} · pantharisports.com</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: OrderCustomsClearedEmail,
  subject: (data: Record<string, any>) => `Order ${data.orderNumber || ''} cleared customs!`,
  displayName: 'Customs cleared',
  previewData: { orderNumber: 'PTH-29481', customerName: 'John', trackingUrl: 'https://pantharisports.com/tracking?order=PTH-29481' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: "'Inter', Arial, sans-serif" }
const container = { padding: '40px 25px' }
const logo = { margin: '0 0 30px' }
const h1 = { fontSize: '20px', fontWeight: 'bold' as const, color: '#000000', margin: '0 0 20px' }
const text = { fontSize: '14px', color: '#55575d', lineHeight: '1.6', margin: '0 0 20px' }
const highlightSection = { backgroundColor: '#eff6ff', borderRadius: '12px', padding: '20px', margin: '0 0 25px', border: '1px solid #bfdbfe' }
const highlightText = { fontSize: '15px', fontWeight: 'bold' as const, color: '#1e40af', margin: '0', textAlign: 'center' as const }
const button = { backgroundColor: '#000000', color: '#ffffff', fontSize: '13px', borderRadius: '12px', padding: '14px 28px', textDecoration: 'none', fontWeight: 'bold' as const, letterSpacing: '1px', textTransform: 'uppercase' as const }
const footer = { fontSize: '12px', color: '#999999', margin: '30px 0 0' }
