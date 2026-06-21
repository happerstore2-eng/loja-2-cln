import logoWhite from "@/assets/logo-white.png";

export const FooterCO = () => {
  return (
    <footer className="bg-footer text-footer-foreground">
      <div className="container mx-auto px-4 lg:px-8 py-10 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] font-semibold mb-4">Atención al Cliente</h4>
            <div className="space-y-2 text-sm text-footer-foreground/60">
              <p>¿Necesitas ayuda? Nuestro equipo está para ti.</p>
              <p>support@pantharisports.com</p>
              <p className="pt-1 font-semibold text-footer-foreground/80">Horario de atención:</p>
              <p>Lun–Vie: 9:00 AM – 5:00 PM</p>
              <p className="text-xs italic">Respondemos en menos de 24 horas.</p>
            </div>
          </div>
          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] font-semibold mb-4">Información</h4>
            <ul className="space-y-2 text-sm text-footer-foreground/60">
              <li>Pago contra entrega en toda Colombia</li>
              <li>Envío gratis a nivel nacional</li>
              <li>Garantía de cambio de 7 días</li>
              <li>Recibe tu pedido en 3 días hábiles</li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] font-semibold mb-4">Suscríbete</h4>
            <p className="text-sm text-footer-foreground/60 mb-3">Recibe ofertas y lanzamientos exclusivos.</p>
            <form onSubmit={(e) => e.preventDefault()} className="flex">
              <input
                type="email"
                placeholder="Correo electrónico"
                className="min-w-0 flex-1 px-4 py-2 text-sm bg-footer-foreground/10 border border-footer-foreground/20 text-footer-foreground placeholder:text-footer-foreground/40 focus:outline-none rounded-l-full"
              />
              <button type="submit" className="shrink-0 px-4 py-2 bg-footer-foreground text-footer text-xs uppercase tracking-[0.1em] font-semibold rounded-r-full">
                Enviar
              </button>
            </form>
          </div>
        </div>
      </div>
      <div className="border-t border-footer-foreground/10 py-6">
        <div className="container mx-auto px-4 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <img src={logoWhite} alt="Panthari" className="h-6 opacity-40" />
          <p className="text-xs text-footer-foreground/40">
            © 2026 Panthari Sneakers. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
};
