/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Heading, Html, Img, Preview, Text, Section } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'Panthari Sneakers'
const LOGO_URL = 'https://qxbdvukdezmcsonsstre.supabase.co/storage/v1/object/public/email-assets/logo-black.png'

interface Props { orderNumber?: string; customerName?: string }

const OrderQualityCheckEmail = ({ orderNumber = 'PTH-00000', customerName }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Order {orderNumber} passed quality inspection ✅</Preview>
    <Body style={main}>
      <Container style={container}>
        <Img src={LOGO_URL} alt="Panthari Sneakers" width="160" height="auto" style={logo} />
        <Heading style={h1}>Quality Check Passed ✅</Heading>
        <Text style={text}>{customerName ? `Hey ${customerName},` : 'Hey there,'}</Text>
        <Text style={text}>Great news! Your order <strong>{orderNumber}</strong> has passed our quality inspection. Every detail has been verified — authenticity, condition, and packaging.</Text>
        <Section style={stepsSection}>
          <Text style={stepDone}>✅ Order received</Text>
          <Text style={stepDone}>✅ Payment confirmed</Text>
          <Text style={stepDone}>✅ Picked & packed</Text>
          <Text style={stepDone}>✅ Quality inspection passed</Text>
          <Text style={stepActive}>🔄 Preparing for shipment</Text>
          <Text style={stepPending}>⬜ Handed to carrier</Text>
        </Section>
        <Text style={text}>Your sneakers are authentic and in perfect condition. They'll be handed to the carrier shortly!</Text>
        <Text style={footer}>Team {SITE_NAME} · pantharisports.com</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: OrderQualityCheckEmail,
  subject: (data: Record<string, any>) => `Order ${data.orderNumber || ''} passed quality check`,
  displayName: 'Quality check passed',
  previewData: { orderNumber: 'PTH-29481', customerName: 'John' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: "'Inter', Arial, sans-serif" }
const container = { padding: '40px 25px' }
const logo = { margin: '0 0 30px' }
const h1 = { fontSize: '20px', fontWeight: 'bold' as const, color: '#000000', margin: '0 0 20px' }
const text = { fontSize: '14px', color: '#55575d', lineHeight: '1.6', margin: '0 0 20px' }
const stepsSection = { backgroundColor: '#f9f9f9', borderRadius: '12px', padding: '20px', margin: '0 0 25px' }
const stepDone = { fontSize: '14px', color: '#22c55e', margin: '0 0 8px' }
const stepActive = { fontSize: '14px', color: '#000000', fontWeight: 'bold' as const, margin: '0 0 8px' }
const stepPending = { fontSize: '14px', color: '#cccccc', margin: '0 0 8px' }
const footer = { fontSize: '12px', color: '#999999', margin: '30px 0 0' }
