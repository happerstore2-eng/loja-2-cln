/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Heading, Html, Img, Preview, Text, Section } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'Panthari Sneakers'
const LOGO_URL = 'https://qxbdvukdezmcsonsstre.supabase.co/storage/v1/object/public/email-assets/logo-black.png'

interface Props { orderNumber?: string; customerName?: string }

const OrderDeliveredEmail = ({ orderNumber = 'PTH-00000', customerName }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Order {orderNumber} delivered! ✅</Preview>
    <Body style={main}>
      <Container style={container}>
        <Img src={LOGO_URL} alt="Panthari Sneakers" width="160" height="auto" style={logo} />
        <Heading style={h1}>Order Delivered! ✅</Heading>
        <Text style={text}>{customerName ? `Hey ${customerName},` : 'Hey there,'}</Text>
        <Text style={text}>Your order <strong>{orderNumber}</strong> has been successfully delivered!</Text>
        <Section style={successSection}>
          <Text style={successText}>🎉 Enjoy your new sneakers!</Text>
        </Section>
        <Text style={text}>If there are any issues with your order, please reach out to us on Instagram <strong>@pantharisneakers</strong> within 7 days.</Text>
        <Text style={text}>Thank you for shopping at Panthari! Your trust is what drives us to bring the best sneakers in the world to your doorstep.</Text>
        <Text style={footer}>Team {SITE_NAME} · pantharisports.com</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: OrderDeliveredEmail,
  subject: (data: Record<string, any>) => `Order ${data.orderNumber || ''} delivered!`,
  displayName: 'Order delivered',
  previewData: { orderNumber: 'PTH-29481', customerName: 'John' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: "'Inter', Arial, sans-serif" }
const container = { padding: '40px 25px' }
const logo = { margin: '0 0 30px' }
const h1 = { fontSize: '20px', fontWeight: 'bold' as const, color: '#000000', margin: '0 0 20px' }
const text = { fontSize: '14px', color: '#55575d', lineHeight: '1.6', margin: '0 0 20px' }
const successSection = { backgroundColor: '#f0fdf4', borderRadius: '12px', padding: '24px', margin: '0 0 25px', border: '1px solid #bbf7d0' }
const successText = { fontSize: '18px', fontWeight: 'bold' as const, color: '#166534', margin: '0', textAlign: 'center' as const }
const footer = { fontSize: '12px', color: '#999999', margin: '30px 0 0' }
