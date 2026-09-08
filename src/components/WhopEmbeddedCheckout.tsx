import { loadWhop } from "@whop/elements";
import { Checkout, CheckoutElement, WhopElements } from "@whop/elements-react";
import { useMemo } from "react";

interface Props {
  planId: string;
}

export function WhopEmbeddedCheckout({ planId }: Props) {
  const elements = useMemo(() => loadWhop(), []);

  return (
    <WhopElements elements={elements}>
      {/* No attribution, no returnUrl and no analytics: nothing about the
          origin site is attached to the order. */}
      <Checkout plan={planId} analytics={false}>
        <CheckoutElement />
      </Checkout>
    </WhopElements>
  );
}

export default WhopEmbeddedCheckout;
