/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Html, Img, Preview, Text, Section } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'Panthari Sneakers'
const LOGO_URL = 'https://qxbdvukdezmcsonsstre.supabase.co/storage/v1/object/public/email-assets/logo-black.png'

interface Props { orderNumber?: string; customerName?: string; currentLocation?: string; trackingUrl?: string }

const OrderInTransitEmail = ({ orderNumber = 'PTH-00000', customerName, currentLocation = 'Regional Distribution Hub', trackingUrl }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Order {orderNumber} is on its way! ✈️</Preview>
    <Body style={main}>
      <Container style={container}>
        <Img src={LOGO_URL} alt="Panthari Sneakers" width="160" height="auto" style={logo} />
        <Heading style={h1}>In Transit ✈️</Heading>
        <Text style={text}>{customerName ? `Hey ${customerName},` : 'Hey there,'}</Text>
        <Text style={text}>Your order <strong>{orderNumber}</strong> is on its way! It has cleared customs and is heading to your local delivery hub.</Text>
        <Section style={locationSection}>
          <Text style={locationLabel}>CURRENT LOCATION</Text>
          <Text style={locationValue}>{currentLocation}</Text>
        </Section>
        <Section style={stepsSection}>
          <Text style={stepDone}>✅ Order confirmed & prepared</Text>
          <Text style={stepDone}>✅ Shipped</Text>
          <Text style={stepDone}>✅ In transit</Text>
          <Text style={stepDone}>✅ Customs clearance completed</Text>
          <Text style={stepActive}>🔄 Heading to local distribution center</Text>
          <Text style={stepPending}>⬜ Out for delivery</Text>
          <Text style={stepPending}>⬜ Delivered</Text>
        </Section>
        {trackingUrl && <Button style={button} href={trackingUrl}>Track Order</Button>}
        <Text style={text}>Almost there! You'll get a notification when your order is out for delivery.</Text>
        <Text style={footer}>Team {SITE_NAME} · pantharisports.com</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: OrderInTransitEmail,
  subject: (data: Record<string, any>) => `Order ${data.orderNumber || ''} is on its way!`,
  displayName: 'Order in transit',
  previewData: { orderNumber: 'PTH-29481', customerName: 'John', currentLocation: 'Distribution Center — New York', trackingUrl: 'https://pantharisports.com/tracking?order=PTH-29481' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: "'Inter', Arial, sans-serif" }
const container = { padding: '40px 25px' }
const logo = { margin: '0 0 30px' }
const h1 = { fontSize: '20px', fontWeight: 'bold' as const, color: '#000000', margin: '0 0 20px' }
const text = { fontSize: '14px', color: '#55575d', lineHeight: '1.6', margin: '0 0 20px' }
const locationSection = { backgroundColor: '#000000', borderRadius: '12px', padding: '20px', margin: '0 0 25px', textAlign: 'center' as const }
const locationLabel = { fontSize: '10px', color: '#999999', letterSpacing: '2px', margin: '0 0 8px', textTransform: 'uppercase' as const }
const locationValue = { fontSize: '16px', fontWeight: 'bold' as const, color: '#ffffff', margin: '0' }
const stepsSection = { backgroundColor: '#f9f9f9', borderRadius: '12px', padding: '20px', margin: '0 0 25px' }
const stepDone = { fontSize: '14px', color: '#22c55e', margin: '0 0 8px' }
const stepActive = { fontSize: '14px', color: '#000000', fontWeight: 'bold' as const, margin: '0 0 8px' }
const stepPending = { fontSize: '14px', color: '#cccccc', margin: '0 0 8px' }
const button = { backgroundColor: '#000000', color: '#ffffff', fontSize: '13px', borderRadius: '12px', padding: '14px 28px', textDecoration: 'none', fontWeight: 'bold' as const, letterSpacing: '1px', textTransform: 'uppercase' as const }
const footer = { fontSize: '12px', color: '#999999', margin: '30px 0 0' }
