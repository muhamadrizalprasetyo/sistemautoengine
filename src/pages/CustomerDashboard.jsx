import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Calendar, Car as CarIcon, Plus, Clock, CheckCircle } from 'lucide-react';
import axios from 'axios';

const CustomerDashboard = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await axios.get('/api/bookings');
      setBookings(response.data);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Menunggu':
        return 'bg-yellow-500/20 text-yellow-400';
      case 'Sedang Dikerjakan':
        return 'bg-blue-500/20 text-blue-400';
      case 'Menunggu Pembayaran':
        return 'bg-orange-500/20 text-orange-400';
      case 'Dibayar':
        return 'bg-purple-500/20 text-purple-400';
      case 'Selesai':
        return 'bg-green-500/20 text-green-400';
      default:
        return 'bg-gray-500/20 text-gray-400';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Menunggu':
        return <Clock className="h-4 w-4" />;
      case 'Sedang Dikerjakan':
        return <CarIcon className="h-4 w-4" />;
      case 'Menunggu Pembayaran':
        return <Clock className="h-4 w-4" />;
      case 'Dibayar':
        return <CheckCircle className="h-4 w-4" />;
      case 'Selesai':
        return <CheckCircle className="h-4 w-4" />;
      default:
        return null;
    }
  };

  const getStatusBadgeColor = (status) => {
    switch (status) {
      case 'Menunggu':
        return 'bg-yellow-100 text-yellow-800';
      case 'Sedang Dikerjakan':
        return 'bg-blue-100 text-blue-800';
      case 'Menunggu Pembayaran':
        return 'bg-orange-100 text-orange-800';
      case 'Dibayar':
        return 'bg-purple-100 text-purple-800';
      case 'Selesai':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-neutral-100 text-neutral-800';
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
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900">Dashboard Pelanggan</h1>
          <p className="text-neutral-600 mt-1">Selamat datang kembali, {user?.nama}</p>
        </div>
        <Link to="/booking" className="btn-primary flex items-center gap-2">
          <Plus className="h-5 w-5" />
          <span>Booking Baru</span>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-neutral-600 text-sm font-medium">Total Booking</p>
              <p className="text-3xl font-bold text-neutral-900 mt-2">{bookings.length}</p>
              <p className="text-xs text-neutral-500 mt-2">Semua waktu</p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
              <Calendar className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-neutral-600 text-sm font-medium">Sedang Dikerjakan</p>
              <p className="text-3xl font-bold text-neutral-900 mt-2">
                {bookings.filter(b => b.status_pengerjaan === 'Sedang Dikerjakan').length}
              </p>
              <p className="text-xs text-neutral-500 mt-2">Dalam proses</p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-orange-100 flex items-center justify-center flex-shrink-0">
              <CarIcon className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-neutral-600 text-sm font-medium">Selesai</p>
              <p className="text-3xl font-bold text-neutral-900 mt-2">
                {bookings.filter(b => b.status_pengerjaan === 'Selesai').length}
              </p>
              <p className="text-xs text-neutral-500 mt-2">Selesai dikerjakan</p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center flex-shrink-0">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Booking History */}
      <div className="card">
        <h2 className="text-lg font-bold text-neutral-900 mb-6">Riwayat Servis Kendaraan</h2>
        
        {bookings.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-lg bg-neutral-100 flex items-center justify-center mx-auto mb-4">
              <CarIcon className="w-8 h-8 text-neutral-400" />
            </div>
            <p className="text-neutral-600 font-medium mb-4">Belum ada booking</p>
            <p className="text-sm text-neutral-500 mb-4">Mulai dengan membuat booking servis pertama Anda</p>
            <Link to="/booking" className="btn-primary inline-block">
              Buat Booking Pertama
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => (
              <div key={booking._id} className="border border-neutral-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="text-base font-semibold text-neutral-900">
                      {booking.no_pelat} - {booking.merek_mobil} {booking.jenis_mobil}
                    </h3>
                    <p className="text-neutral-600 text-sm mt-1">
                      {new Date(booking.tanggal).toLocaleDateString('id-ID', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusBadgeColor(booking.status_pengerjaan)}`}>
                    {booking.status_pengerjaan}
                  </span>
                </div>
                
                {booking.layanan && booking.layanan.length > 0 && (
                  <div className="mt-3">
                    <p className="text-sm text-neutral-600 mb-2 font-medium">Layanan:</p>
                    <div className="flex flex-wrap gap-2">
                      {booking.layanan.map((service) => (
                        <span key={service._id} className="bg-neutral-100 px-3 py-1 rounded-full text-sm text-neutral-700">
                          {service.nama_jasa}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                
                {booking.foto_mobil && (
                  <div className="mt-3">
                    <p className="text-sm text-neutral-600 mb-2 font-medium">Foto Kendaraan:</p>
                    <img
                      src={`/uploads/${booking.foto_mobil}`}
                      alt="Foto mobil"
                      className="w-32 h-24 object-cover rounded-lg border border-neutral-200"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerDashboard;
