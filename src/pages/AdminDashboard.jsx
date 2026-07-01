import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Car as CarIcon, CheckCircle, Play, ArrowRight, Wifi, CreditCard } from 'lucide-react';
import axios from 'axios';
import { useSocket } from '../context/SocketContext';
import Badge from '../components/Badge';

const AdminDashboard = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const { socket } = useSocket();

  const fetchBookings = useCallback(async () => {
    try {
      const response = await axios.get('/api/bookings');
      setBookings(response.data);
      setLastRefresh(new Date());
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  // Socket auto-refresh: reload bookings saat ada event masuk
  useEffect(() => {
    if (!socket) return;

    const handleRefresh = () => fetchBookings();

    socket.on('new_booking', handleRefresh);
    socket.on('booking_status_changed', handleRefresh);
    socket.on('new_transaction', handleRefresh);

    return () => {
      socket.off('new_booking', handleRefresh);
      socket.off('booking_status_changed', handleRefresh);
      socket.off('new_transaction', handleRefresh);
    };
  }, [socket, fetchBookings]);

  const updateStatus = async (bookingId, newStatus) => {
    try {
      await axios.put(`/api/bookings/${bookingId}/status`, { status_pengerjaan: newStatus });
      fetchBookings();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Menunggu':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'Sedang Dikerjakan':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'Menunggu Pembayaran':
        return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      case 'Dibayar':
        return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case 'Selesai':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const filteredBookings = {
    menunggu: bookings.filter(b => b.status_pengerjaan === 'Menunggu'),
    sedang: bookings.filter(b => b.status_pengerjaan === 'Sedang Dikerjakan'),
    menungguPembayaran: bookings.filter(b => b.status_pengerjaan === 'Menunggu Pembayaran'),
    dibayar: bookings.filter(b => b.status_pengerjaan === 'Dibayar'),
    selesai: bookings.filter(b => b.status_pengerjaan === 'Selesai')
  };

  const getStatusBadgeVariant = (status) => {
    switch (status) {
      case 'Menunggu':
        return 'warning';
      case 'Sedang Dikerjakan':
        return 'info';
      case 'Menunggu Pembayaran':
        return 'warning';
      case 'Dibayar':
        return 'primary';
      case 'Selesai':
        return 'success';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-12 h-12 border-4 border-neutral-200 border-t-accent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900">Dashboard Kasir</h1>
          <p className="text-neutral-600 mt-2">Kelola pesanan dan transaksi kendaraan</p>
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

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Menunggu */}
        <div className="bg-neutral-100 rounded-xl p-4 space-y-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-warning/10 flex items-center justify-center">
              <Clock className="w-6 h-6 text-warning" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-neutral-800">Menunggu</h2>
              <p className="text-sm text-neutral-500">{filteredBookings.menunggu.length} pesanan</p>
            </div>
          </div>
          
          {filteredBookings.menunggu.length === 0 ? (
            <div className="card text-center py-8">
              <Clock className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
              <p className="text-neutral-500 text-sm">Tidak ada pesanan menunggu</p>
            </div>
          ) : (
            filteredBookings.menunggu.map((booking) => (
              <div key={booking._id} className="card">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-semibold text-neutral-800">{booking.no_pelat}</h3>
                    <p className="text-sm text-neutral-500 mt-1">{booking.merek_mobil} {booking.jenis_mobil}</p>
                    <p className="text-sm text-neutral-500 mt-1">
                      {booking.user_id?.nama || 'Pelanggan'}
                    </p>
                  </div>
                  <Badge variant={getStatusBadgeVariant(booking.status_pengerjaan)} size="sm">
                    {booking.status_pengerjaan}
                  </Badge>
                </div>
                
                {booking.layanan && booking.layanan.length > 0 && (
                  <div className="mt-3 mb-3">
                    {booking.layanan.map((service) => (
                      <span key={service._id} className="inline-block bg-neutral-100 px-2 py-1 rounded text-xs text-neutral-600 mr-1 mb-1">
                        {service.nama_jasa}
                      </span>
                    ))}
                  </div>
                )}
                
                <button
                  onClick={() => updateStatus(booking._id, 'Sedang Dikerjakan')}
                  className="btn-primary w-full flex items-center justify-center gap-2 text-sm"
                >
                  <Play className="h-4 w-4" />
                  <span>Mulai Kerjakan</span>
                </button>
              </div>
            ))
          )}
        </div>

        {/* Sedang Dikerjakan */}
        <div className="bg-neutral-100 rounded-xl p-4 space-y-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-info/10 flex items-center justify-center">
              <CarIcon className="w-6 h-6 text-info" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-neutral-800">Dikerjakan</h2>
              <p className="text-sm text-neutral-500">{filteredBookings.sedang.length} pesanan</p>
            </div>
          </div>
          
          {filteredBookings.sedang.length === 0 ? (
            <div className="card text-center py-8">
              <CarIcon className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
              <p className="text-neutral-500 text-sm">Tidak ada pesanan sedang dikerjakan</p>
            </div>
          ) : (
            filteredBookings.sedang.map((booking) => (
              <div key={booking._id} className="card">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-semibold text-neutral-800">{booking.no_pelat}</h3>
                    <p className="text-sm text-neutral-500 mt-1">{booking.merek_mobil} {booking.jenis_mobil}</p>
                    <p className="text-sm text-neutral-500 mt-1">
                      {booking.user_id?.nama || 'Pelanggan'}
                    </p>
                  </div>
                  <Badge variant={getStatusBadgeVariant(booking.status_pengerjaan)} size="sm">
                    {booking.status_pengerjaan}
                  </Badge>
                </div>
                
                {booking.layanan && booking.layanan.length > 0 && (
                  <div className="mt-3 mb-3">
                    {booking.layanan.map((service) => (
                      <span key={service._id} className="inline-block bg-neutral-100 px-2 py-1 rounded text-xs text-neutral-600 mr-1 mb-1">
                        {service.nama_jasa}
                      </span>
                    ))}
                  </div>
                )}
                
                <div className="space-y-2">
                  <button
                    onClick={() => updateStatus(booking._id, 'Menunggu Pembayaran')}
                    className="btn-primary w-full flex items-center justify-center gap-2 text-sm"
                  >
                    <CreditCard className="h-4 w-4" />
                    <span>Proses Pembayaran</span>
                  </button>
                  <Link
                    to="/pos"
                    state={{ booking }}
                    className="btn-secondary w-full flex items-center justify-center gap-2 text-sm"
                  >
                    <span>Buka POS</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Menunggu Pembayaran */}
        <div className="bg-neutral-100 rounded-xl p-4 space-y-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-warning/10 flex items-center justify-center">
              <CreditCard className="w-6 h-6 text-warning" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-neutral-800">Menunggu Bayar</h2>
              <p className="text-sm text-neutral-500">{filteredBookings.menungguPembayaran.length} pesanan</p>
            </div>
          </div>

          {filteredBookings.menungguPembayaran.length === 0 ? (
            <div className="card text-center py-8">
              <CreditCard className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
              <p className="text-neutral-500 text-sm">Tidak ada pesanan menunggu pembayaran</p>
            </div>
          ) : (
            filteredBookings.menungguPembayaran.map((booking) => (
              <div key={booking._id} className="card">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-semibold text-neutral-800">{booking.no_pelat}</h3>
                    <p className="text-sm text-neutral-500 mt-1">{booking.merek_mobil} {booking.jenis_mobil}</p>
                    <p className="text-sm text-neutral-500 mt-1">
                      {booking.user_id?.nama || 'Pelanggan'}
                    </p>
                  </div>
                  <Badge variant={getStatusBadgeVariant(booking.status_pengerjaan)} size="sm">
                    {booking.status_pengerjaan}
                  </Badge>
                </div>

                {booking.estimasi_harga > 0 && (
                  <div className="mt-2 mb-2 bg-neutral-50 rounded p-2">
                    <p className="text-xs text-neutral-500">Estimasi:</p>
                    <p className="text-sm font-semibold text-neutral-800">Rp {booking.estimasi_harga.toLocaleString('id-ID')}</p>
                  </div>
                )}

                {booking.layanan && booking.layanan.length > 0 && (
                  <div className="mt-2 mb-2">
                    {booking.layanan.map((service) => (
                      <span key={service._id} className="inline-block bg-neutral-100 px-2 py-1 rounded text-xs text-neutral-600 mr-1 mb-1">
                        {service.nama_jasa}
                      </span>
                    ))}
                  </div>
                )}

                <div className="space-y-2">
                  <Link
                    to="/pos"
                    state={{ booking }}
                    className="btn-primary w-full flex items-center justify-center gap-2 text-sm"
                  >
                    <span>Bayar Sekarang</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Dibayar */}
        <div className="bg-neutral-100 rounded-xl p-4 space-y-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <CreditCard className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-neutral-800">Dibayar</h2>
              <p className="text-sm text-neutral-500">{filteredBookings.dibayar.length} pesanan</p>
            </div>
          </div>

          {filteredBookings.dibayar.length === 0 ? (
            <div className="card text-center py-8">
              <CreditCard className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
              <p className="text-neutral-500 text-sm">Tidak ada pesanan yang sudah dibayar</p>
            </div>
          ) : (
            filteredBookings.dibayar.map((booking) => (
              <div key={booking._id} className="card">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-semibold text-neutral-800">{booking.no_pelat}</h3>
                    <p className="text-sm text-neutral-500 mt-1">{booking.merek_mobil} {booking.jenis_mobil}</p>
                    <p className="text-sm text-neutral-500 mt-1">
                      {booking.user_id?.nama || 'Pelanggan'}
                    </p>
                  </div>
                  <Badge variant={getStatusBadgeVariant(booking.status_pengerjaan)} size="sm">
                    {booking.status_pengerjaan}
                  </Badge>
                </div>

                {booking.layanan && booking.layanan.length > 0 && (
                  <div className="mt-3">
                    {booking.layanan.map((service) => (
                      <span key={service._id} className="inline-block bg-neutral-100 px-2 py-1 rounded text-xs text-neutral-600 mr-1 mb-1">
                        {service.nama_jasa}
                      </span>
                    ))}
                  </div>
                )}

                <button
                  onClick={() => updateStatus(booking._id, 'Selesai')}
                  className="btn-primary w-full flex items-center justify-center gap-2 text-sm mt-3"
                >
                  <CheckCircle className="h-4 w-4" />
                  <span>Selesai & Ambil</span>
                </button>
              </div>
            ))
          )}
        </div>

        {/* Selesai */}
        <div className="bg-neutral-100 rounded-xl p-4 space-y-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-success" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-neutral-800">Selesai</h2>
              <p className="text-sm text-neutral-500">{filteredBookings.selesai.length} pesanan</p>
            </div>
          </div>
          
          {filteredBookings.selesai.length === 0 ? (
            <div className="card text-center py-8">
              <CheckCircle className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
              <p className="text-neutral-500 text-sm">Tidak ada pesanan selesai</p>
            </div>
          ) : (
            filteredBookings.selesai.map((booking) => (
              <div key={booking._id} className="card">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-semibold text-neutral-800">{booking.no_pelat}</h3>
                    <p className="text-sm text-neutral-500 mt-1">{booking.merek_mobil} {booking.jenis_mobil}</p>
                    <p className="text-sm text-neutral-500 mt-1">
                      {booking.user_id?.nama || 'Pelanggan'}
                    </p>
                  </div>
                  <Badge variant={getStatusBadgeVariant(booking.status_pengerjaan)} size="sm">
                    {booking.status_pengerjaan}
                  </Badge>
                </div>
                
                {booking.layanan && booking.layanan.length > 0 && (
                  <div className="mt-3">
                    {booking.layanan.map((service) => (
                      <span key={service._id} className="inline-block bg-neutral-100 px-2 py-1 rounded text-xs text-neutral-600 mr-1 mb-1">
                        {service.nama_jasa}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
