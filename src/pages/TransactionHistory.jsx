import { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Receipt,
  Search,
  Eye,
  X,
  Calendar,
  CreditCard,
  User,
  ChevronUp,
  ChevronDown,
  DollarSign,
  ShoppingCart,
} from 'lucide-react';
import StatsCard from '../components/StatsCard';
import Table from '../components/Table';
import Badge from '../components/Badge';

const TransactionHistory = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterMethod, setFilterMethod] = useState('');
  const [detailModal, setDetailModal] = useState(null);
  const [sortDir, setSortDir] = useState('desc');

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await axios.get('/api/transactions');
      setTransactions(res.data);
    } catch (err) {
      console.error('Error fetching transactions:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (val) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);

  const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  const getPaymentBadgeVariant = (method) => {
    const map = {
      Tunai: 'tunai',
      BCA: 'bca',
      BRI: 'bri',
      QRIS: 'qris',
    };
    return map[method] || 'default';
  };

  const getStatusBadgeVariant = (status) => {
    return status === 'Lunas' ? 'success' : 'warning';
  };

  // Filter + search
  const displayed = transactions
    .filter((t) => {
      const booking = t.booking_id;
      const matchSearch =
        !search ||
        (booking?.no_pelat || '').toLowerCase().includes(search.toLowerCase()) ||
        (booking?.user_id?.nama || '').toLowerCase().includes(search.toLowerCase());
      const matchMethod = !filterMethod || t.metode_pembayaran === filterMethod;
      return matchSearch && matchMethod;
    })
    .sort((a, b) => {
      const dA = new Date(a.createdAt);
      const dB = new Date(b.createdAt);
      return sortDir === 'desc' ? dB - dA : dA - dB;
    });

  // Stats
  const totalRevenue = transactions.reduce((sum, t) => sum + t.total_bayar, 0);
  const todayCount = transactions.filter(
    (t) => new Date(t.createdAt).toDateString() === new Date().toDateString()
  ).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-12 h-12 border-4 border-neutral-200 border-t-accent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-neutral-900">Riwayat Transaksi</h1>
        <p className="text-neutral-600 mt-1">Lihat semua transaksi POS yang telah dilakukan</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-6">
        <StatsCard
          title="Total Transaksi"
          value={transactions.length}
          icon={ShoppingCart}
          color="primary"
        />
        <StatsCard
          title="Total Pendapatan"
          value={formatCurrency(totalRevenue)}
          icon={DollarSign}
          color="primary"
        />
        <StatsCard
          title="Transaksi Hari Ini"
          value={todayCount}
          icon={Receipt}
          color="primary"
        />
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
          <input
            type="text"
            placeholder="Cari no. pelat atau nama pelanggan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-12"
            id="input-search-transaction"
          />
        </div>
        <select
          value={filterMethod}
          onChange={(e) => setFilterMethod(e.target.value)}
          className="input w-full sm:w-48"
          id="filter-payment-method"
        >
          <option value="">Semua Metode</option>
          <option value="Tunai">Tunai</option>
          <option value="BCA">BCA</option>
          <option value="BRI">BRI</option>
          <option value="QRIS">QRIS</option>
        </select>
        <button
          onClick={() => setSortDir(sortDir === 'desc' ? 'asc' : 'desc')}
          className="btn-secondary flex items-center gap-2 whitespace-nowrap"
        >
          <Calendar className="w-4 h-4" />
          <span>{sortDir === 'desc' ? 'Terbaru' : 'Terlama'}</span>
          {sortDir === 'desc' ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
        </button>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <Table
          columns={[
            {
              key: 'tanggal',
              label: 'Tanggal',
              align: 'left',
              render: (value, row) => formatDate(row.createdAt),
            },
            {
              key: 'no_pelat',
              label: 'No. Pelat',
              align: 'left',
              render: (value, row) => row.booking_id?.no_pelat || '-',
            },
            {
              key: 'kasir',
              label: 'Kasir',
              align: 'left',
              render: (value, row) => (
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-neutral-500" />
                  <span>{row.kasir_id?.nama || '-'}</span>
                </div>
              ),
            },
            {
              key: 'metode',
              label: 'Metode',
              align: 'center',
              render: (value, row) => (
                <Badge variant={getPaymentBadgeVariant(row.metode_pembayaran)} size="sm">
                  {row.metode_pembayaran}
                </Badge>
              ),
            },
            {
              key: 'status',
              label: 'Status',
              align: 'center',
              render: (value, row) => (
                <Badge variant={getStatusBadgeVariant(row.status_pembayaran)} size="sm">
                  {row.status_pembayaran}
                </Badge>
              ),
            },
            {
              key: 'total',
              label: 'Total',
              align: 'right',
              render: (value, row) => formatCurrency(row.total_bayar),
            },
            {
              key: 'detail',
              label: 'Detail',
              align: 'center',
              render: (value, row) => (
                <button
                  onClick={() => setDetailModal(row)}
                  className="p-2 text-neutral-500 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                  title="Lihat Detail"
                >
                  <Eye className="w-4 h-4" />
                </button>
              ),
            },
          ]}
          data={displayed}
        />
      </div>

      {/* Detail Modal */}
      {detailModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg animate-[fadeIn_0.2s_ease-out] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-neutral-200 sticky top-0 bg-white">
              <h2 className="text-xl font-bold text-neutral-900">Detail Transaksi</h2>
              <button
                onClick={() => setDetailModal(null)}
                className="p-2 text-neutral-500 hover:text-neutral-700 hover:bg-neutral-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Meta */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-neutral-500">Tanggal</p>
                  <p className="font-medium text-neutral-900">{formatDate(detailModal.createdAt)}</p>
                </div>
                <div>
                  <p className="text-neutral-500">No. Pelat</p>
                  <p className="font-medium text-neutral-900">{detailModal.booking_id?.no_pelat || '-'}</p>
                </div>
                <div>
                  <p className="text-neutral-500">Kasir</p>
                  <p className="font-medium text-neutral-900">{detailModal.kasir_id?.nama || '-'}</p>
                </div>
                <div>
                  <p className="text-neutral-500">Metode</p>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${getPaymentBadge(detailModal.metode_pembayaran)}`}
                  >
                    {detailModal.metode_pembayaran}
                  </span>
                </div>
              </div>

              {/* Jasa */}
              {detailModal.jasa_dikerjakan && detailModal.jasa_dikerjakan.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-neutral-700 mb-2">Jasa Dikerjakan</h3>
                  <div className="bg-neutral-50 rounded-lg overflow-hidden">
                    {detailModal.jasa_dikerjakan.map((jasa, idx) => (
                      <div
                        key={idx}
                        className="flex justify-between px-4 py-3 border-b border-neutral-100 last:border-0"
                      >
                        <span className="text-sm text-neutral-700">{jasa.nama_jasa}</span>
                        <span className="text-sm font-medium text-neutral-900">
                          {formatCurrency(jasa.harga)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Items */}
              {detailModal.items_dibeli && detailModal.items_dibeli.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-neutral-700 mb-2">Sparepart / Barang</h3>
                  <div className="bg-neutral-50 rounded-lg overflow-hidden">
                    {detailModal.items_dibeli.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex justify-between items-center px-4 py-3 border-b border-neutral-100 last:border-0"
                      >
                        <div>
                          <p className="text-sm text-neutral-700">{item.nama_barang}</p>
                          <p className="text-xs text-neutral-500">
                            {item.jumlah} x {formatCurrency(item.harga_satuan)}
                          </p>
                        </div>
                        <span className="text-sm font-medium text-neutral-900">
                          {formatCurrency(item.subtotal)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Total */}
              <div className="flex justify-between items-center pt-4 border-t border-neutral-200">
                <span className="text-lg font-bold text-neutral-900">Total Bayar</span>
                <span className="text-2xl font-bold text-accent">
                  {formatCurrency(detailModal.total_bayar)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TransactionHistory;
