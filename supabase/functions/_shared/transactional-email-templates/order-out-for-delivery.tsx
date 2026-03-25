/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Html, Img, Preview, Text, Section } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'Panthari Sneakers'
const LOGO_URL = 'https://qxbdvukdezmcsonsstre.supabase.co/storage/v1/object/public/email-assets/logo-black.png'

interface Props { orderNumber?: string; customerName?: string; trackingUrl?: string }

const OrderOutForDeliveryEmail = ({ orderNumber = 'PTH-00000', customerName, trackingUrl }: Props) => (
  <Html lang="pt-BR" dir="ltr">
    <Head />
    <Preview>Pedido {orderNumber} saiu para entrega! 🏃</Preview>
    <Body style={main}>
      <Container style={container}>
        <Img src={LOGO_URL} alt="Panthari Sneakers" width="160" height="auto" style={logo} />
        <Heading style={h1}>Saiu para Entrega! 🏃</Heading>
        <Text style={text}>{customerName ? `Olá ${customerName},` : 'Olá,'}</Text>
        <Text style={text}>Ótimas notícias! Seu pedido <strong>{orderNumber}</strong> saiu para entrega e chegará hoje.</Text>
        <Section style={highlightSection}>
          <Text style={highlightText}>📍 O entregador está a caminho do seu endereço</Text>
        </Section>
        <Text style={text}>Certifique-se de que alguém estará disponível para receber o pacote. Se você não estiver em casa, o entregador tentará novamente ou deixará em local seguro.</Text>
        {trackingUrl && <Button style={button} href={trackingUrl}>Acompanhar em Tempo Real</Button>}
        <Text style={footer}>Equipe {SITE_NAME} · pantharisports.com</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: OrderOutForDeliveryEmail,
  subject: (data: Record<string, any>) => `Pedido ${data.orderNumber || ''} saiu para entrega!`,
  displayName: 'Saiu para entrega',
  previewData: { orderNumber: 'PTH-29481', customerName: 'João', trackingUrl: 'https://pantharisports.com/tracking?order=PTH-29481' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: "'Inter', Arial, sans-serif" }
const container = { padding: '40px 25px' }
const brand = { fontSize: '24px', fontWeight: 'bold' as const, color: '#000000', margin: '0 0 30px', letterSpacing: '6px' }
const h1 = { fontSize: '20px', fontWeight: 'bold' as const, color: '#000000', margin: '0 0 20px' }
const text = { fontSize: '14px', color: '#55575d', lineHeight: '1.6', margin: '0 0 20px' }
const highlightSection = { backgroundColor: '#f0fdf4', borderRadius: '12px', padding: '20px', margin: '0 0 25px', border: '1px solid #bbf7d0' }
const highlightText = { fontSize: '15px', fontWeight: 'bold' as const, color: '#166534', margin: '0', textAlign: 'center' as const }
const button = { backgroundColor: '#000000', color: '#ffffff', fontSize: '13px', borderRadius: '12px', padding: '14px 28px', textDecoration: 'none', fontWeight: 'bold' as const, letterSpacing: '1px', textTransform: 'uppercase' as const }
const footer = { fontSize: '12px', color: '#999999', margin: '30px 0 0' }
