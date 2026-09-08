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
      <Checkout plan={planId}>
        <CheckoutElement />
      </Checkout>
    </WhopElements>
  );
}

export default WhopEmbeddedCheckout;
