/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Html, Img, Preview, Text, Section } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'Panthari'
const LOGO_URL = 'https://qxbdvukdezmcsonsstre.supabase.co/storage/v1/object/public/email-assets/logo-black.png'
const SHOP_URL = 'https://panthari-oficial.com/home'

interface Props { orderNumber?: string; customerName?: string }

const OrderProcessingEmail = ({ orderNumber = 'PTH-00000', customerName }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Order {orderNumber} is being prepared — ships within 2 business days</Preview>
    <Body style={main}>
      <Container style={container}>
        <Img src={LOGO_URL} alt="Panthari" width="160" height="auto" style={logo} />
        <Heading style={h1}>Order Being Prepared 📦</Heading>
        <Text style={text}>{customerName ? `Hey ${customerName},` : 'Hey there,'}</Text>
        <Text style={text}>Your order <strong>{orderNumber}</strong> has been sent to our fulfillment center and is being carefully prepared.</Text>

        <Section style={etaSection}>
          <Text style={etaLabel}>PREPARATION TIME</Text>
          <Text style={etaValue}>2 business days</Text>
          <Text style={etaNote}>You'll receive your tracking code by email as soon as it ships.</Text>
        </Section>

        <Section style={stepsSection}>
          <Text style={stepDone}>✅ Order received</Text>
          <Text style={stepDone}>✅ Payment confirmed</Text>
          <Text style={stepActive}>🔄 Picking &amp; packing</Text>
          <Text style={stepPending}>⬜ Quality inspection</Text>
          <Text style={stepPending}>⬜ Handed to carrier</Text>
        </Section>

        <Text style={text}>Every item goes through a rigorous quality check before shipping.</Text>

        <Section style={ctaSection}>
          <Button style={button} href={SHOP_URL}>Browse More Bags</Button>
        </Section>

        <Text style={footer}>Team {SITE_NAME} · pantharisports.com</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: OrderProcessingEmail,
  subject: (data: Record<string, any>) => `Order ${data.orderNumber || ''} is being prepared`,
  displayName: 'Order processing',
  previewData: { orderNumber: 'PTH-29481', customerName: 'John' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: "'Inter', Arial, sans-serif" }
const container = { padding: '40px 25px' }
const logo = { margin: '0 0 30px' }
const h1 = { fontSize: '20px', fontWeight: 'bold' as const, color: '#000000', margin: '0 0 20px' }
const text = { fontSize: '14px', color: '#55575d', lineHeight: '1.6', margin: '0 0 20px' }
const etaSection = { backgroundColor: '#f4f4f4', borderRadius: '12px', padding: '20px', margin: '0 0 25px' }
const etaLabel = { fontSize: '10px', color: '#888888', letterSpacing: '2px', margin: '0 0 6px', textTransform: 'uppercase' as const }
const etaValue = { fontSize: '18px', fontWeight: 'bold' as const, color: '#000000', margin: '0 0 8px' }
const etaNote = { fontSize: '13px', color: '#55575d', margin: '0', lineHeight: '1.5' }
const stepsSection = { backgroundColor: '#f9f9f9', borderRadius: '12px', padding: '20px', margin: '0 0 25px' }
const stepDone = { fontSize: '14px', color: '#22c55e', margin: '0 0 8px' }
const stepActive = { fontSize: '14px', color: '#000000', fontWeight: 'bold' as const, margin: '0 0 8px' }
const stepPending = { fontSize: '14px', color: '#cccccc', margin: '0 0 8px' }
const ctaSection = { margin: '10px 0 0' }
const button = { backgroundColor: '#000000', color: '#ffffff', fontSize: '13px', borderRadius: '12px', padding: '14px 28px', textDecoration: 'none', fontWeight: 'bold' as const, letterSpacing: '1px', textTransform: 'uppercase' as const }
const footer = { fontSize: '12px', color: '#999999', margin: '30px 0 0' }
