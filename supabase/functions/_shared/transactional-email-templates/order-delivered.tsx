/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Heading, Html, Img, Preview, Text, Section } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'Panthari Sneakers'
const LOGO_URL = 'https://qxbdvukdezmcsonsstre.supabase.co/storage/v1/object/public/email-assets/logo-black.png'

interface Props { orderNumber?: string; customerName?: string }

const OrderDeliveredEmail = ({ orderNumber = 'PTH-00000', customerName }: Props) => (
  <Html lang="pt-BR" dir="ltr">
    <Head />
    <Preview>Pedido {orderNumber} entregue! ✅</Preview>
    <Body style={main}>
      <Container style={container}>
        <Img src={LOGO_URL} alt="Panthari Sneakers" width="160" height="auto" style={logo} />
        <Heading style={h1}>Pedido Entregue! ✅</Heading>
        <Text style={text}>{customerName ? `Olá ${customerName},` : 'Olá,'}</Text>
        <Text style={text}>Seu pedido <strong>{orderNumber}</strong> foi entregue com sucesso!</Text>
        <Section style={successSection}>
          <Text style={successText}>🎉 Aproveite seus novos sneakers!</Text>
        </Section>
        <Text style={text}>Se houver qualquer problema com seu pedido, entre em contato conosco pelo Instagram <strong>@pantharisneakers</strong> em até 7 dias.</Text>
        <Text style={text}>Obrigado por comprar na Panthari! Sua confiança é o que nos motiva a trazer os melhores sneakers do mundo até você.</Text>
        <Text style={footer}>Equipe {SITE_NAME} · pantharisports.com</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: OrderDeliveredEmail,
  subject: (data: Record<string, any>) => `Pedido ${data.orderNumber || ''} entregue!`,
  displayName: 'Pedido entregue',
  previewData: { orderNumber: 'PTH-29481', customerName: 'João' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: "'Inter', Arial, sans-serif" }
const container = { padding: '40px 25px' }
const brand = { fontSize: '24px', fontWeight: 'bold' as const, color: '#000000', margin: '0 0 30px', letterSpacing: '6px' }
const h1 = { fontSize: '20px', fontWeight: 'bold' as const, color: '#000000', margin: '0 0 20px' }
const text = { fontSize: '14px', color: '#55575d', lineHeight: '1.6', margin: '0 0 20px' }
const successSection = { backgroundColor: '#f0fdf4', borderRadius: '12px', padding: '24px', margin: '0 0 25px', border: '1px solid #bbf7d0' }
const successText = { fontSize: '18px', fontWeight: 'bold' as const, color: '#166534', margin: '0', textAlign: 'center' as const }
const footer = { fontSize: '12px', color: '#999999', margin: '30px 0 0' }
