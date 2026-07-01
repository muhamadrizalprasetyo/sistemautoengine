import { useState, useEffect, useCallback } from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, DollarSign, ShoppingCart, AlertTriangle, ArrowUpRight, Wifi, Package } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import StatsCard from '../components/StatsCard';
import Badge from '../components/Badge';

const OwnerDashboard = () => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [analytics, setAnalytics] = useState(null);
  const [inventories, setInventories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  useEffect(() => {
    if (!user) {
      setError('Anda belum login');
      setLoading(false);
      return;
    }
    if (user.role !== 'owner') {
      setError('Anda tidak memiliki akses ke dashboard owner');
      setLoading(false);
      return;
    }
    fetchAnalytics();
  }, [user]);

  const fetchAnalytics = useCallback(async () => {
    try {
      const [analyticsRes, inventoriesRes] = await Promise.all([
        axios.get('/api/transactions/analytics/data'),
        axios.get('/api/inventories'),
      ]);
      setAnalytics(analyticsRes.data);
      setInventories(inventoriesRes.data);
      setLastRefresh(new Date());
      setError(null);
    } catch (error) {
      setError(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Socket auto-refresh saat ada transaksi baru
  useEffect(() => {
    if (!socket) return;
    const handleNewTransaction = () => fetchAnalytics();
    socket.on('new_transaction', handleNewTransaction);
    return () => socket.off('new_transaction', handleNewTransaction);
  }, [socket, fetchAnalytics]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-neutral-200 border-t-accent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-neutral-600 font-medium">Memuat data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card bg-red-50 border border-red-200">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-red-100 flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="w-6 h-6 text-accent" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-neutral-900">Terjadi Kesalahan</h3>
            <p className="text-sm text-neutral-600 mt-1">{error}</p>
          </div>
          <button
            onClick={fetchAnalytics}
            className="btn-primary whitespace-nowrap"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="card text-center py-12">
        <p className="text-neutral-600">Gagal memuat data analitik</p>
      </div>
    );
  }

  const COLORS = ['#DC2626', '#3B82F6', '#10B981', '#F59E0B', '#8B5CF6'];
  const revenueData = Object.entries(analytics.revenueByMonth).map(([month, revenue]) => ({
    month: month.substring(0, 3),
    revenue
  }));

  const paymentData = Object.entries(analytics.paymentMethods).map(([method, count]) => ({
    name: method,
    value: count
  }));

  const lowStockCount = inventories.filter(i => i.stok_sisa <= i.limit_stok).length;
  const avgTransaction = analytics.totalTransactions > 0
    ? Math.round(analytics.totalRevenue / analytics.totalTransactions)
    : 0;

  return (
    <div>
      {/* Live Badge Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900">Dashboard Owner</h1>
          <p className="text-neutral-600 mt-1">Pantau performa bengkel secara real-time</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 border border-green-200 rounded-full">
            <Wifi className="w-3.5 h-3.5 text-green-600" />
            <span className="text-xs font-medium text-green-700">Live</span>
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
          </div>
          <span className="text-xs text-neutral-400">
            Update: {lastRefresh.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard
          title="Total Pendapatan"
          value={`Rp ${analytics.totalRevenue.toLocaleString('id-ID')}`}
          icon={DollarSign}
          color="primary"
        />
        <StatsCard
          title="Total Transaksi"
          value={analytics.totalTransactions}
          icon={ShoppingCart}
          color="primary"
        />
        <StatsCard
          title="Rata-rata Transaksi"
          value={`Rp ${avgTransaction.toLocaleString('id-ID')}`}
          icon={TrendingUp}
          color="primary"
        />
        <StatsCard
          title="Stok Menipis"
          value={lowStockCount}
          icon={Package}
          color="primary"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Revenue Chart */}
        <div className="card">
          <h2 className="text-lg font-bold text-neutral-900 mb-6">Pendapatan Bulanan</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
              <XAxis dataKey="month" stroke="#9ca3af" style={{ fontSize: '12px' }} />
              <YAxis stroke="#9ca3af" style={{ fontSize: '12px' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                }}
                formatter={(value) => `Rp ${value.toLocaleString('id-ID')}`}
                cursor={{ fill: 'rgba(220, 38, 38, 0.1)' }}
              />
              <Bar dataKey="revenue" fill="#DC2626" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Payment Methods */}
        <div className="card">
          <h2 className="text-lg font-bold text-neutral-900 mb-6">Metode Pembayaran</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={paymentData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {paymentData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Fast Moving Items */}
      <div className="card">
        <h2 className="text-lg font-bold text-neutral-800 mb-6">Produk Paling Cepat Terjual</h2>
        {analytics.fastMovingItems.length === 0 ? (
          <div className="py-12 text-center">
            <div className="w-16 h-16 rounded-lg bg-neutral-100 flex items-center justify-center mx-auto mb-4">
              <ShoppingCart className="w-8 h-8 text-neutral-400" />
            </div>
            <p className="text-neutral-600 font-medium">Belum ada data penjualan</p>
            <p className="text-sm text-neutral-500 mt-1">Data akan tampil setelah ada transaksi</p>
          </div>
        ) : (
          <div className="space-y-3">
            {analytics.fastMovingItems.map((item, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-4 bg-neutral-50 hover:bg-neutral-100 rounded-lg transition-colors border border-neutral-200"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-primary">#{index + 1}</span>
                  </div>
                  <div>
                    <p className="text-neutral-800 font-medium">{item.name}</p>
                    <p className="text-xs text-neutral-500 mt-1">Terjual {item.quantity} unit</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-neutral-800">{item.quantity}</p>
                  <p className="text-xs text-neutral-500">unit</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default OwnerDashboard;
