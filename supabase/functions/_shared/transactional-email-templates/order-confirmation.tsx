/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Heading, Html, Img, Preview, Text, Section, Hr, Button } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'Panthari Sneakers'
const LOGO_URL = 'https://qxbdvukdezmcsonsstre.supabase.co/storage/v1/object/public/email-assets/logo-black.png'

interface OrderConfirmationProps {
  orderNumber?: string
  customerName?: string
  items?: Array<{ name: string; variant?: string; quantity: number; price: string }>
  total?: string
  currency?: string
  trackingUrl?: string
}

const OrderConfirmationEmail = ({ orderNumber = 'PTH-00000', customerName, items = [], total = '0.00', currency = 'USD', trackingUrl }: OrderConfirmationProps) => (
  <Html lang="pt-BR" dir="ltr">
    <Head />
    <Preview>Pedido {orderNumber} confirmado — Panthari</Preview>
    <Body style={main}>
      <Container style={container}>
        <Img src={LOGO_URL} alt="Panthari Sneakers" width="160" height="auto" style={logo} />
        <Heading style={h1}>Pedido Confirmado! 🎉</Heading>
        <Text style={text}>{customerName ? `Olá ${customerName},` : 'Olá,'}</Text>
        <Text style={text}>Seu pedido <strong>{orderNumber}</strong> foi recebido com sucesso! Estamos processando e você receberá atualizações por e-mail a cada etapa.</Text>
        
        <Section style={itemsSection}>
          <Text style={sectionTitle}>ITENS DO PEDIDO</Text>
          {items.map((item, i) => (
            <Section key={i} style={itemRow}>
              <Text style={itemName}>{item.name}{item.variant ? ` — ${item.variant}` : ''}</Text>
              <Text style={itemDetail}>Qtd: {item.quantity} · {currency} {item.price}</Text>
            </Section>
          ))}
          <Hr style={divider} />
          <Text style={totalText}>Total: {currency} {total}</Text>
        </Section>

        {trackingUrl && <Button style={button} href={trackingUrl}>Rastrear Pedido</Button>}
        
        <Text style={text}>Próximo passo: seu pedido será inspecionado e preparado para envio. Enviaremos uma atualização assim que estiver a caminho!</Text>
        <Text style={footer}>Equipe Panthari · pantharisports.com</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: OrderConfirmationEmail,
  subject: (data: Record<string, any>) => `Pedido ${data.orderNumber || ''} confirmado — Panthari`,
  displayName: 'Confirmação de pedido',
  previewData: {
    orderNumber: 'PTH-29481',
    customerName: 'João',
    items: [
      { name: 'Nike Air Max 90', variant: 'Tamanho 42', quantity: 1, price: '189.90' },
      { name: 'Adidas Superstar', variant: 'Tamanho 40', quantity: 1, price: '159.90' },
    ],
    total: '349.80',
    currency: 'USD',
    trackingUrl: 'https://pantharisports.com/tracking?order=PTH-29481',
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: "'Inter', Arial, sans-serif" }
const container = { padding: '40px 25px' }
const brand = { fontSize: '24px', fontWeight: 'bold' as const, color: '#000000', margin: '0 0 30px', letterSpacing: '6px' }
const h1 = { fontSize: '20px', fontWeight: 'bold' as const, color: '#000000', margin: '0 0 20px' }
const text = { fontSize: '14px', color: '#55575d', lineHeight: '1.6', margin: '0 0 20px' }
const sectionTitle = { fontSize: '11px', fontWeight: 'bold' as const, color: '#000000', letterSpacing: '2px', margin: '0 0 12px', textTransform: 'uppercase' as const }
const itemsSection = { backgroundColor: '#f9f9f9', borderRadius: '12px', padding: '20px', margin: '0 0 25px' }
const itemRow = { margin: '0 0 10px' }
const itemName = { fontSize: '14px', fontWeight: '600' as const, color: '#000000', margin: '0 0 2px' }
const itemDetail = { fontSize: '12px', color: '#888888', margin: '0' }
const divider = { borderColor: '#e5e5e5', margin: '15px 0' }
const totalText = { fontSize: '16px', fontWeight: 'bold' as const, color: '#000000', margin: '0', textAlign: 'right' as const }
const button = { backgroundColor: '#000000', color: '#ffffff', fontSize: '13px', borderRadius: '12px', padding: '14px 28px', textDecoration: 'none', fontWeight: 'bold' as const, letterSpacing: '1px', textTransform: 'uppercase' as const }
const footer = { fontSize: '12px', color: '#999999', margin: '30px 0 0' }
