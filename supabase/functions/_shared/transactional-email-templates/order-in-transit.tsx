/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Html, Img, Preview, Text, Section } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'Panthari Sneakers'
const LOGO_URL = 'https://qxbdvukdezmcsonsstre.supabase.co/storage/v1/object/public/email-assets/logo-black.png'

interface Props { orderNumber?: string; customerName?: string; currentLocation?: string; trackingUrl?: string }

const OrderInTransitEmail = ({ orderNumber = 'PTH-00000', customerName, currentLocation = 'Centro de Distribuição Regional', trackingUrl }: Props) => (
  <Html lang="pt-BR" dir="ltr">
    <Head />
    <Preview>Pedido {orderNumber} está a caminho! ✈️</Preview>
    <Body style={main}>
      <Container style={container}>
        <Img src={LOGO_URL} alt="Panthari Sneakers" width="160" height="auto" style={logo} />
        <Heading style={h1}>Em Trânsito ✈️</Heading>
        <Text style={text}>{customerName ? `Olá ${customerName},` : 'Olá,'}</Text>
        <Text style={text}>Seu pedido <strong>{orderNumber}</strong> está a caminho! Ele já passou pelo desembaraço aduaneiro e está em rota de entrega.</Text>
        <Section style={locationSection}>
          <Text style={locationLabel}>LOCALIZAÇÃO ATUAL</Text>
          <Text style={locationValue}>{currentLocation}</Text>
        </Section>
        <Section style={stepsSection}>
          <Text style={stepDone}>✅ Pedido confirmado e preparado</Text>
          <Text style={stepDone}>✅ Enviado ao transportador</Text>
          <Text style={stepDone}>✅ Em trânsito internacional</Text>
          <Text style={stepDone}>✅ Desembaraço aduaneiro concluído</Text>
          <Text style={stepActive}>🔄 Em rota para o centro de distribuição local</Text>
          <Text style={stepPending}>⬜ Saiu para entrega</Text>
          <Text style={stepPending}>⬜ Entregue</Text>
        </Section>
        {trackingUrl && <Button style={button} href={trackingUrl}>Rastrear Pedido</Button>}
        <Text style={text}>Estamos quase lá! Você receberá uma notificação quando seu pedido sair para entrega.</Text>
        <Text style={footer}>Equipe {SITE_NAME} · pantharisports.com</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: OrderInTransitEmail,
  subject: (data: Record<string, any>) => `Pedido ${data.orderNumber || ''} está a caminho!`,
  displayName: 'Pedido em trânsito',
  previewData: { orderNumber: 'PTH-29481', customerName: 'João', currentLocation: 'Centro de Distribuição — São Paulo', trackingUrl: 'https://pantharisports.com/tracking?order=PTH-29481' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: "'Inter', Arial, sans-serif" }
const container = { padding: '40px 25px' }
const brand = { fontSize: '24px', fontWeight: 'bold' as const, color: '#000000', margin: '0 0 30px', letterSpacing: '6px' }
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
