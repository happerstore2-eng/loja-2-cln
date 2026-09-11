/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Heading, Html, Img, Preview, Text, Section, Hr } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'Panthari'
const LOGO_URL = 'https://qxbdvukdezmcsonsstre.supabase.co/storage/v1/object/public/email-assets/logo-black.png'

interface Props {
  orderNumber?: string
  customerName?: string
  productName?: string
  productImage?: string
}

const OrderProcessingEmail = ({ orderNumber = 'PTH-00000', customerName, productName, productImage }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Order {orderNumber} is being prepared</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={logoWrap}>
          <Img src={LOGO_URL} alt={SITE_NAME} width="140" height="auto" style={logo} />
        </Section>

        <Heading style={h1}>Your order is being prepared</Heading>
        <Text style={text}>{customerName ? `Hi ${customerName},` : 'Hi there,'}</Text>
        <Text style={text}>
          Order <strong style={strong}>{orderNumber}</strong> is at our fulfillment center and is being carefully packed.
        </Text>

        {(productImage || productName) && (
          <Section style={card}>
            {productImage && <Img src={productImage} alt={productName || SITE_NAME} width="180" height="auto" style={productImg} />}
            {productName && <Text style={productNameStyle}>{productName}</Text>}
          </Section>
        )}

        <Section style={card}>
          <Text style={etaLabel}>Preparation time</Text>
          <Text style={etaValue}>2 business days</Text>
          <Text style={etaNote}>You will receive your tracking code by email as soon as it ships.</Text>
        </Section>

        <Text style={text}>Every item passes a quality inspection before leaving our facility.</Text>

        <Hr style={footerDivider} />
        <Text style={footer}>Team {SITE_NAME}</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: OrderProcessingEmail,
  subject: (data: Record<string, any>) => `Order ${data.orderNumber || ''} is being prepared`,
  displayName: 'Order processing',
  previewData: {
    orderNumber: 'PTH-1005',
    customerName: 'John',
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
const etaLabel = { fontSize: '11px', color: '#8a8d93', letterSpacing: '2px', margin: '0 0 8px', textTransform: 'uppercase' as const }
const etaValue = { fontSize: '18px', fontWeight: 'bold' as const, color: '#111111', margin: '0 0 10px' }
const etaNote = { fontSize: '13px', color: '#4b4d52', margin: '0', lineHeight: '1.55' }
const footerDivider = { borderColor: '#ececec', margin: '32px 0 16px' }
const footer = { fontSize: '12px', color: '#9a9a9a', margin: '0', textAlign: 'center' as const }
