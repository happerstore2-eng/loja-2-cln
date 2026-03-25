/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Heading, Html, Img, Preview, Text, Section } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'Panthari Sneakers'
const LOGO_URL = 'https://qxbdvukdezmcsonsstre.supabase.co/storage/v1/object/public/email-assets/logo-black.png'

interface Props { orderNumber?: string; customerName?: string }

const OrderProcessingEmail = ({ orderNumber = 'PTH-00000', customerName }: Props) => (
  <Html lang="pt-BR" dir="ltr">
    <Head />
    <Preview>Pedido {orderNumber} está sendo preparado</Preview>
    <Body style={main}>
      <Container style={container}>
        <Img src={LOGO_URL} alt="Panthari Sneakers" width="160" height="auto" style={logo} />
        <Heading style={h1}>Pedido em Preparação 📦</Heading>
        <Text style={text}>{customerName ? `Olá ${customerName},` : 'Olá,'}</Text>
        <Text style={text}>Seu pedido <strong>{orderNumber}</strong> foi enviado ao nosso centro de fulfillment e está sendo preparado com cuidado.</Text>
        <Section style={stepsSection}>
          <Text style={stepDone}>✅ Pedido recebido</Text>
          <Text style={stepDone}>✅ Pagamento confirmado</Text>
          <Text style={stepActive}>🔄 Separação e empacotamento</Text>
          <Text style={stepPending}>⬜ Controle de qualidade</Text>
          <Text style={stepPending}>⬜ Enviado ao transportador</Text>
        </Section>
        <Text style={text}>Cada item passa por uma inspeção de qualidade rigorosa antes do envio. Assim que seu pedido for despachado, você receberá o código de rastreio.</Text>
        <Text style={footer}>Equipe {SITE_NAME} · pantharisports.com</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: OrderProcessingEmail,
  subject: (data: Record<string, any>) => `Pedido ${data.orderNumber || ''} em preparação`,
  displayName: 'Pedido em preparação',
  previewData: { orderNumber: 'PTH-29481', customerName: 'João' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: "'Inter', Arial, sans-serif" }
const container = { padding: '40px 25px' }
const brand = { fontSize: '24px', fontWeight: 'bold' as const, color: '#000000', margin: '0 0 30px', letterSpacing: '6px' }
const h1 = { fontSize: '20px', fontWeight: 'bold' as const, color: '#000000', margin: '0 0 20px' }
const text = { fontSize: '14px', color: '#55575d', lineHeight: '1.6', margin: '0 0 20px' }
const stepsSection = { backgroundColor: '#f9f9f9', borderRadius: '12px', padding: '20px', margin: '0 0 25px' }
const stepDone = { fontSize: '14px', color: '#22c55e', margin: '0 0 8px' }
const stepActive = { fontSize: '14px', color: '#000000', fontWeight: 'bold' as const, margin: '0 0 8px' }
const stepPending = { fontSize: '14px', color: '#cccccc', margin: '0 0 8px' }
const footer = { fontSize: '12px', color: '#999999', margin: '30px 0 0' }
