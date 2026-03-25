/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Html, Img, Preview, Text, Section } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'Panthari Sneakers'
const LOGO_URL = 'https://qxbdvukdezmcsonsstre.supabase.co/storage/v1/object/public/email-assets/logo-black.png'

interface Props { orderNumber?: string; customerName?: string; trackingCode?: string; trackingUrl?: string }

const OrderShippedEmail = ({ orderNumber = 'PTH-00000', customerName, trackingCode, trackingUrl }: Props) => (
  <Html lang="pt-BR" dir="ltr">
    <Head />
    <Preview>Pedido {orderNumber} foi enviado! 🚀</Preview>
    <Body style={main}>
      <Container style={container}>
        <Img src={LOGO_URL} alt="Panthari Sneakers" width="160" height="auto" style={logo} />
        <Heading style={h1}>Pedido Enviado! 🚀</Heading>
        <Text style={text}>{customerName ? `Olá ${customerName},` : 'Olá,'}</Text>
        <Text style={text}>Seu pedido <strong>{orderNumber}</strong> foi despachado e entregue ao transportador internacional.</Text>
        {trackingCode && (
          <Section style={trackingSection}>
            <Text style={trackingLabel}>CÓDIGO DE RASTREIO</Text>
            <Text style={trackingCodeStyle}>{trackingCode}</Text>
          </Section>
        )}
        <Section style={stepsSection}>
          <Text style={stepDone}>✅ Pedido recebido</Text>
          <Text style={stepDone}>✅ Pagamento confirmado</Text>
          <Text style={stepDone}>✅ Separado e embalado</Text>
          <Text style={stepDone}>✅ Controle de qualidade aprovado</Text>
          <Text style={stepActive}>🔄 Entregue ao transportador</Text>
          <Text style={stepPending}>⬜ Em trânsito internacional</Text>
          <Text style={stepPending}>⬜ Desembaraço aduaneiro</Text>
          <Text style={stepPending}>⬜ Em rota de entrega</Text>
        </Section>
        {trackingUrl && <Button style={button} href={trackingUrl}>Rastrear Pedido</Button>}
        <Text style={text}>O prazo estimado de entrega é de 10-20 dias úteis. Enviaremos novas atualizações conforme seu pedido avançar.</Text>
        <Text style={footer}>Equipe {SITE_NAME} · pantharisports.com</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: OrderShippedEmail,
  subject: (data: Record<string, any>) => `Pedido ${data.orderNumber || ''} foi enviado!`,
  displayName: 'Pedido enviado',
  previewData: { orderNumber: 'PTH-29481', customerName: 'João', trackingCode: 'PTH29481BR', trackingUrl: 'https://pantharisports.com/tracking?order=PTH-29481' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: "'Inter', Arial, sans-serif" }
const container = { padding: '40px 25px' }
const brand = { fontSize: '24px', fontWeight: 'bold' as const, color: '#000000', margin: '0 0 30px', letterSpacing: '6px' }
const h1 = { fontSize: '20px', fontWeight: 'bold' as const, color: '#000000', margin: '0 0 20px' }
const text = { fontSize: '14px', color: '#55575d', lineHeight: '1.6', margin: '0 0 20px' }
const trackingSection = { backgroundColor: '#000000', borderRadius: '12px', padding: '20px', margin: '0 0 25px', textAlign: 'center' as const }
const trackingLabel = { fontSize: '10px', color: '#999999', letterSpacing: '2px', margin: '0 0 8px', textTransform: 'uppercase' as const }
const trackingCodeStyle = { fontSize: '20px', fontWeight: 'bold' as const, color: '#ffffff', margin: '0', letterSpacing: '3px' }
const stepsSection = { backgroundColor: '#f9f9f9', borderRadius: '12px', padding: '20px', margin: '0 0 25px' }
const stepDone = { fontSize: '14px', color: '#22c55e', margin: '0 0 8px' }
const stepActive = { fontSize: '14px', color: '#000000', fontWeight: 'bold' as const, margin: '0 0 8px' }
const stepPending = { fontSize: '14px', color: '#cccccc', margin: '0 0 8px' }
const button = { backgroundColor: '#000000', color: '#ffffff', fontSize: '13px', borderRadius: '12px', padding: '14px 28px', textDecoration: 'none', fontWeight: 'bold' as const, letterSpacing: '1px', textTransform: 'uppercase' as const }
const footer = { fontSize: '12px', color: '#999999', margin: '30px 0 0' }
