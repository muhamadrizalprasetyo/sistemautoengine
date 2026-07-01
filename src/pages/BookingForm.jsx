import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Car, Upload } from 'lucide-react';
import axios from 'axios';

const BookingForm = () => {
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [selectedServices, setSelectedServices] = useState([]);
  const [formData, setFormData] = useState({
    no_pelat: '',
    jenis_mobil: '',
    merek_mobil: '',
    tanggal: '',
    catatan: '',
    metode_pembayaran_booking: 'Lunas Nanti',
    dp_amount: 0
  });
  const [photo, setPhoto] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const response = await axios.get('/api/services');
      setServices(response.data);
    } catch (error) {
      console.error('Error fetching services:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleServiceToggle = (serviceId) => {
    setSelectedServices(prev =>
      prev.includes(serviceId)
        ? prev.filter(id => id !== serviceId)
        : [...prev, serviceId]
    );
  };

  const handlePhotoChange = (e) => {
    setPhoto(e.target.files[0]);
  };

  // Calculate estimated price
  const estimatedPrice = selectedServices.reduce((sum, serviceId) => {
    const service = services.find(s => s._id === serviceId);
    return sum + (service ? service.harga_dasar : 0);
  }, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (selectedServices.length === 0) {
      setError('Pilih minimal satu layanan');
      setLoading(false);
      return;
    }

    if (formData.metode_pembayaran_booking === 'DP' && (!formData.dp_amount || formData.dp_amount <= 0)) {
      setError('Masukkan jumlah DP yang valid');
      setLoading(false);
      return;
    }

    if (formData.metode_pembayaran_booking === 'DP' && formData.dp_amount >= estimatedPrice) {
      setError('Jumlah DP tidak boleh melebihi harga estimasi');
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post('/api/bookings', {
        ...formData,
        layanan: selectedServices
      });

      // Upload photo if selected
      if (photo) {
        const formDataPhoto = new FormData();
        formDataPhoto.append('foto', photo);
        await axios.post(`/api/bookings/${response.data.booking._id}/photo`, formDataPhoto, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      navigate('/customer');
    } catch (err) {
      setError(err.response?.data?.message || 'Booking gagal');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-6">Booking Servis Kendaraan</h1>

      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {/* Vehicle Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white flex items-center space-x-2">
              <Car className="h-5 w-5" />
              <span>Informasi Kendaraan</span>
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="no_pelat" className="block text-sm font-medium text-gray-300 mb-2">
                  Nomor Pelat
                </label>
                <input
                  id="no_pelat"
                  name="no_pelat"
                  type="text"
                  required
                  className="input"
                  value={formData.no_pelat}
                  onChange={handleChange}
                  placeholder="B 1234 ABC"
                />
              </div>
              
              <div>
                <label htmlFor="merek_mobil" className="block text-sm font-medium text-gray-300 mb-2">
                  Merek Mobil
                </label>
                <input
                  id="merek_mobil"
                  name="merek_mobil"
                  type="text"
                  required
                  className="input"
                  value={formData.merek_mobil}
                  onChange={handleChange}
                  placeholder="Toyota, Honda, dll."
                />
              </div>
              
              <div>
                <label htmlFor="jenis_mobil" className="block text-sm font-medium text-gray-300 mb-2">
                  Jenis Mobil
                </label>
                <input
                  id="jenis_mobil"
                  name="jenis_mobil"
                  type="text"
                  required
                  className="input"
                  value={formData.jenis_mobil}
                  onChange={handleChange}
                  placeholder="Avanza, Civic, dll."
                />
              </div>
              
              <div>
                <label htmlFor="tanggal" className="block text-sm font-medium text-gray-300 mb-2">
                  Tanggal Booking
                </label>
                <input
                  id="tanggal"
                  name="tanggal"
                  type="date"
                  required
                  className="input"
                  value={formData.tanggal}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          {/* Services Selection */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white flex items-center space-x-2">
              <Calendar className="h-5 w-5" />
              <span>Pilih Layanan</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {services.map((service) => (
                <div
                  key={service._id}
                  className={`p-4 rounded-lg border-2 cursor-pointer transition-colors ${
                    selectedServices.includes(service._id)
                      ? 'border-primary-500 bg-primary-500/10'
                      : 'border-dark-600 bg-dark-700 hover:border-dark-500'
                  }`}
                  onClick={() => handleServiceToggle(service._id)}
                >
                  <h4 className="font-semibold text-white">{service.nama_jasa}</h4>
                  <p className="text-sm text-gray-400 mt-1">{service.estimasi_waktu}</p>
                  <p className="text-primary-400 font-semibold mt-2">
                    Rp {service.harga_dasar.toLocaleString('id-ID')}
                  </p>
                </div>
              ))}
            </div>

            {/* Estimated Price */}
            {selectedServices.length > 0 && (
              <div className="bg-dark-700 rounded-lg p-4 border border-dark-600">
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Estimasi Total Harga:</span>
                  <span className="text-2xl font-bold text-primary-400">
                    Rp {estimatedPrice.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Photo Upload */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white flex items-center space-x-2">
              <Upload className="h-5 w-5" />
              <span>Foto Mobil (Opsional)</span>
            </h3>
            
            <div>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="input"
              />
              {photo && (
                <p className="text-sm text-gray-400 mt-2">File dipilih: {photo.name}</p>
              )}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label htmlFor="catatan" className="block text-sm font-medium text-gray-300 mb-2">
              Catatan Tambahan (Opsional)
            </label>
            <textarea
              id="catatan"
              name="catatan"
              rows="3"
              className="input"
              value={formData.catatan}
              onChange={handleChange}
              placeholder="Keluhan atau permintaan khusus..."
            />
          </div>

          {/* Payment Method Selection */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white flex items-center space-x-2">
              <Upload className="h-5 w-5" />
              <span>Metode Pembayaran</span>
            </h3>

            <div>
              <label htmlFor="metode_pembayaran_booking" className="block text-sm font-medium text-gray-300 mb-2">
                Pilih Metode Pembayaran
              </label>
              <select
                id="metode_pembayaran_booking"
                name="metode_pembayaran_booking"
                className="input"
                value={formData.metode_pembayaran_booking}
                onChange={handleChange}
              >
                <option value="Lunas Nanti">Lunas Nanti (Saat Pengambilan)</option>
                <option value="DP">DP (Down Payment)</option>
                <option value="Full Payment">Full Payment (Sekarang)</option>
              </select>
            </div>

            {formData.metode_pembayaran_booking === 'DP' && (
              <div>
                <label htmlFor="dp_amount" className="block text-sm font-medium text-gray-300 mb-2">
                  Jumlah DP
                </label>
                <input
                  id="dp_amount"
                  name="dp_amount"
                  type="number"
                  min="0"
                  max={estimatedPrice}
                  className="input"
                  value={formData.dp_amount}
                  onChange={handleChange}
                  placeholder="Masukkan jumlah DP"
                />
                <p className="text-xs text-gray-400 mt-1">
                  Sisa pembayaran: Rp {(estimatedPrice - formData.dp_amount).toLocaleString('id-ID')}
                </p>
              </div>
            )}

            {formData.metode_pembayaran_booking === 'Full Payment' && (
              <div className="bg-green-500/10 border border-green-500 rounded-lg p-4">
                <p className="text-green-400 text-sm">
                  Anda akan membayar full payment sekarang: <span className="font-bold">Rp {estimatedPrice.toLocaleString('id-ID')}</span>
                </p>
              </div>
            )}
          </div>

          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? 'Memproses...' : 'Booking Sekarang'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default BookingForm;
