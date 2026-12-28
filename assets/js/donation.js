async function loadDonation() {
  try {
    const response = await fetch('https://last-donation-api.vercel.app/api/last_donation', {
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) return;

    const donation = await response.json();
    const amount = Number(donation?.origin_amount);
    if (!Number.isFinite(amount) || amount <= 0) return;

    const name = donation.donator_info?.name;
    const currency = donation.origin_currency;
    if (!/^[a-z]{3}$/i.test(currency ?? '')) return;
    const block = document.querySelector('#donation');
    block.querySelector('bdi').textContent = typeof name === 'string' && name.trim() ? name.trim() : 'Аноним';
    block.querySelector('strong').textContent = amount.toLocaleString('ru-RU', {
      style: 'currency', currency, minimumFractionDigits: 0
    });
    block.hidden = false;
  } catch (error) {
    console.warn('Не удалось загрузить последний донат:', error.message);
  }
}

loadDonation();
