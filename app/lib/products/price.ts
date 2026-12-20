const storeCurrency = "CAD";

const priceFormatter = new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: storeCurrency,
    trailingZeroDisplay: "stripIfInteger",
});

export function formatProductPrice(price: number) {
    return `${priceFormatter.format(price)} ${storeCurrency}`;
}
