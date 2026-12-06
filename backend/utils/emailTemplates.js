
const escapeHtml = (value = '') =>
  String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[char])

const formatPrice = (amount) =>
  `R ${Number(amount).toLocaleString('en-ZA', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`

const formatItems = (items) => items.map((item) => `
  <tr>
    <td style="padding:12px;border-bottom:1px solid #eee;">
      <strong>${escapeHtml(item.name)}</strong>
      ${item.fabricColor ? `<br><small>Fabric: ${escapeHtml(item.fabricColor)}</small>` : ''}
      ${item.feetColor ? `<br><small>Feet: ${escapeHtml(item.feetColor)}</small>` : ''}
    </td>
    <td style="padding:12px;border-bottom:1px solid #eee;text-align:center;">
      ${item.quantity}
    </td>
    <td style="padding:12px;border-bottom:1px solid #eee;text-align:right;">
      ${formatPrice(item.price * item.quantity)}
    </td>
  </tr>
`).join('')

const emailLayout = (content) => `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:30px 10px;background:#F5F3EB;font-family:Arial,sans-serif;color:#333C32;">
  <div style="max-width:650px;margin:auto;background:#ffffff;border-radius:8px;overflow:hidden;">
    <div style="background:#333C32;padding:28px;text-align:center;">
      <h1 style="margin:0;color:#F5F3EB;letter-spacing:3px;">VUSUMZIPICKS</h1>
      <p style="color:#A8AA91;margin-bottom:0;">Sculptural Living, Designed for Space</p>
    </div>

    <div style="padding:30px;">
      ${content}
    </div>

    <div style="background:#F5F3EB;padding:20px;text-align:center;font-size:12px;color:#66715A;">
      <p>Thank you for choosing Vusumzipicks.</p>
      <p>© ${new Date().getFullYear()} Vusumzipicks. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
`

const orderItemsTable = (items) => `
  <table style="width:100%;border-collapse:collapse;margin:20px 0;font-size:14px;">
    <thead>
      <tr style="background:#F5F3EB;">
        <th style="padding:12px;text-align:left;">Product</th>
        <th style="padding:12px;text-align:center;">Qty</th>
        <th style="padding:12px;text-align:right;">Subtotal</th>
      </tr>
    </thead>
    <tbody>
      ${formatItems(items)}
    </tbody>
  </table>
`

const customerOrderEmail = (order, customer) => {
  const isEFT = order.paymentMethod === 'eft'

  return emailLayout(`
    <h2>Thank you for your order, ${escapeHtml(customer.firstName)}!</h2>

    <p>We've successfully received your order. Here is your order summary.</p>

    <p><strong>Order number:</strong> ${escapeHtml(order._id)}</p>
    <p><strong>Order status:</strong> ${escapeHtml(order.orderStatus)}</p>
    <p><strong>Payment method:</strong> ${escapeHtml(order.paymentMethod)}</p>
    <p><strong>Payment status:</strong> ${escapeHtml(order.paymentStatus)}</p>

    ${orderItemsTable(order.orderItems)}

    <h3 style="text-align:right;">
      Total: ${formatPrice(order.totalPrice)}
    </h3>

    ${isEFT ? `
      <div style="background:#F5F3EB;padding:18px;border-radius:6px;">
        <h3>EFT payment reference</h3>
        <p style="font-size:20px;font-weight:bold;letter-spacing:1px;">
          ${escapeHtml(order.paymentReference)}
        </p>
        <p>Your payment is pending verification. Your order will be processed once payment has been confirmed.</p>
      </div>
    ` : `
      <p>Your selected payment method is cash on delivery.</p>
    `}

    <h3>Delivery address</h3>
    <p>
      ${escapeHtml(order.shippingAddress.firstName)}
      ${escapeHtml(order.shippingAddress.lastName)}<br>
      ${escapeHtml(order.shippingAddress.address)}<br>
      ${escapeHtml(order.shippingAddress.city)},
      ${escapeHtml(order.shippingAddress.province)}<br>
      ${escapeHtml(order.shippingAddress.postalCode)}<br>
      ${escapeHtml(order.shippingAddress.phone)}
    </p>
  `)
}

const adminOrderEmail = (order, customer) => emailLayout(`
  <h2>New order received!</h2>

  <p>A new customer order has been placed on Vusumzipicks.</p>

  <p><strong>Order number:</strong> ${escapeHtml(order._id)}</p>
  <p><strong>Customer:</strong> ${escapeHtml(customer.firstName)} ${escapeHtml(customer.lastName)}</p>
  <p><strong>Email:</strong> ${escapeHtml(customer.email)}</p>
  <p><strong>Phone:</strong> ${escapeHtml(order.shippingAddress.phone)}</p>

  ${orderItemsTable(order.orderItems)}

  <h3 style="text-align:right;">
    Total: ${formatPrice(order.totalPrice)}
  </h3>

  <h3>Payment information</h3>
  <p><strong>Method:</strong> ${escapeHtml(order.paymentMethod)}</p>
  <p><strong>Reference:</strong> ${escapeHtml(order.paymentReference || 'N/A')}</p>
  <p><strong>Payment status:</strong> ${escapeHtml(order.paymentStatus)}</p>

  <h3>Delivery address</h3>
  <p>
    ${escapeHtml(order.shippingAddress.address)}<br>
    ${escapeHtml(order.shippingAddress.city)},
    ${escapeHtml(order.shippingAddress.province)}<br>
    ${escapeHtml(order.shippingAddress.postalCode)}
  </p>

  <p>Please log in to the admin dashboard to manage this order.</p>
`)


const customerWelcomeEmail = (customer) => emailLayout(`
  <h2>Welcome to Vusumzipicks, ${escapeHtml(customer.firstName)}!</h2>

  <p>Your account has been successfully created.</p>

  <p>We're delighted to have you join us.</p>

  <div style="background:#F5F3EB;padding:20px;border-radius:6px;margin:20px 0;">
    <h3>Your account details</h3>
    <p><strong>Name:</strong> ${escapeHtml(customer.firstName)} ${escapeHtml(customer.lastName)}</p>
    <p><strong>Email:</strong> ${escapeHtml(customer.email)}</p>
  </div>

  <p>You can now explore our furniture collection and discover pieces designed to transform your living space.</p>

  <p style="text-align:center;margin-top:30px;">
    <strong>Thank you for choosing Vusumzipicks!</strong>
  </p>
`)


const customerPaymentConfirmationEmail = (order, customer) =>
  emailLayout(`
    <h2>Payment received, ${escapeHtml(customer.firstName)}!</h2>

    <p>We're pleased to confirm that your EFT payment has been verified.</p>

    <div style="background:#F5F3EB;padding:20px;border-radius:6px;">
      <h3>Payment details</h3>
      <p><strong>Order number:</strong> ${escapeHtml(order._id)}</p>
      <p><strong>Payment reference:</strong> ${escapeHtml(order.paymentReference || 'N/A')}</p>
      <p><strong>Amount received:</strong> ${formatPrice(order.totalPrice)}</p>
      <p><strong>Payment status:</strong> PAID</p>
    </div>

    <p>Your order is now awaiting processing. We'll keep you updated as it progresses.</p>

    <p>Thank you for choosing Vusumzipicks!</p>
  `)


module.exports = {
  customerOrderEmail,
  adminOrderEmail,
  customerWelcomeEmail,
  customerPaymentConfirmationEmail,
}
