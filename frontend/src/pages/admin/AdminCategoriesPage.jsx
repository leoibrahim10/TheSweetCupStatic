// frontend/src/pages/admin/AdminCategoriesPage.jsx
import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Layers, AlertCircle, X, Check, Upload } from 'lucide-react';
import { api } from '../../services/api';
import { assetUrl } from '../../utils/assets';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form modal
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);

  const initialForm = {
    name: '',
    description: '',
    image_url: ''
  };
  const [form, setForm] = useState(initialForm);
  const [fixedCategoryNumber, setFixedCategoryNumber] = useState(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  const nextCategoryNumber =
    categories.reduce((max, cat) => Math.max(max, Number(cat.display_order) || 0), 0) + 1;

  useEffect(() => {
    loadCategories();
  }, []);

  async function loadCategories() {
    setLoading(true);
    try {
      const res = await api.getCategories();
      if (res?.categories) {
        const sorted = [...res.categories].sort(
          (a, b) => (Number(a.display_order) || 0) - (Number(b.display_order) || 0)
        );
        setCategories(sorted);
      }
    } catch (err) {
      console.error('Failed to load categories:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleOpenAdd = () => {
    setForm(initialForm);
    setFixedCategoryNumber(null);
    setIsEditing(false);
    setCurrentId(null);
    setFormError('');
    setModalOpen(true);
  };

  const handleOpenEdit = (cat) => {
    setForm({
      name: cat.name || '',
      description: cat.description || '',
      image_url: cat.image_url || ''
    });
    setFixedCategoryNumber(cat.display_order ?? 0);
    setIsEditing(true);
    setCurrentId(cat.id);
    setFormError('');
    setModalOpen(true);
  };

  const handleCoverUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setFormError('Cover image file exceeds maximum 5MB size limit.');
      e.target.value = '';
      return;
    }

    setUploadingCover(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const uploadRes = await api.uploadImage({
          file_name: file.name,
          file_data: reader.result,
          content_type: file.type
        });

        if (uploadRes?.image_url) {
          setForm((prev) => ({ ...prev, image_url: uploadRes.image_url }));
          setFormError('');
        }
      } catch (err) {
        setFormError('Failed to upload cover image: ' + err.message);
      } finally {
        setUploadingCover(false);
        e.target.value = '';
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setFormError('Category name is required.');

    setSaving(true);
    setFormError('');

    const payload = {
      name: form.name,
      description: form.description,
      image_url: form.image_url
    };

    try {
      if (isEditing) {
        await api.updateCategory(currentId, payload);
      } else {
        await api.createCategory(payload);
      }
      setModalOpen(false);
      loadCategories();
    } catch (err) {
      setFormError(err.message || 'Error saving category');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete category "${name}"?`)) return;

    try {
      await api.deleteCategory(id);
      loadCategories();
    } catch (err) {
      // Backend validates if active products exist in category and blocks deletion!
      alert(err.message);
    }
  };

  return (
    <div className="admin-categories-page">
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '16px',
          marginBottom: '28px'
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.9rem', color: 'var(--text-main)', margin: '0 0 6px' }}>
            Category Management
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', margin: 0 }}>
            Organize stationery collections, assign cover visuals, and protect against orphaned products.
          </p>
        </div>

        <button onClick={handleOpenAdd} className="btn btn-primary">
          <Plus size={18} />
          <span>Create Category</span>
        </button>
      </div>

      {/* Categories Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
          gap: '24px'
        }}
      >
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="sweet-card"
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            {/* Visual Header */}
            <div
              style={{
                height: '140px',
                position: 'relative',
                backgroundColor: 'var(--pink-100)',
                overflow: 'hidden'
              }}
            >
              <img
                src={cat.image_url || assetUrl('/product-placeholder.svg')}
                alt={cat.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div
                style={{
                  position: 'absolute',
                  top: '10px',
                  right: '10px',
                  backgroundColor: 'rgba(255,255,255,0.9)',
                  padding: '4px 10px',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  color: 'var(--pink-600)'
                }}
              >
                Category Number: #{cat.display_order ?? 0}
              </div>
            </div>

            {/* Content & Actions */}
            <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
              <h3 style={{ fontSize: '1.25rem', color: 'var(--pink-600)', margin: '0 0 6px' }}>
                {cat.name}
              </h3>
              <p
                style={{
                  color: 'var(--text-muted)',
                  fontSize: '0.88rem',
                  lineHeight: 1.5,
                  margin: '0 0 16px',
                  flexGrow: 1
                }}
              >
                {cat.description || 'No description provided.'}
              </p>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '10px',
                  borderTop: '1px solid var(--border-color)',
                  paddingTop: '14px'
                }}
              >
                <button
                  onClick={() => handleOpenEdit(cat)}
                  className="btn btn-outline btn-sm"
                  title="Edit Category"
                >
                  <Edit2 size={14} />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => handleDelete(cat.id, cat.name)}
                  className="btn btn-sm"
                  style={{ backgroundColor: '#FFEBEE', color: '#D32F2F' }}
                  title="Delete Category"
                >
                  <Trash2 size={14} />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Category Modal */}
      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal-content" style={{ maxWidth: '500px' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '1.4rem', color: 'var(--pink-600)', margin: 0 }}>
                {isEditing ? 'Edit Category' : 'Create New Category'}
              </h2>
              <button onClick={() => setModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={22} color="#7A656F" />
              </button>
            </div>

            {formError && (
              <div
                style={{
                  backgroundColor: '#FFEBEE',
                  color: '#C62828',
                  padding: '12px',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '16px',
                  fontSize: '0.9rem',
                  fontWeight: 600
                }}
              >
                {formError}
              </div>
            )}

            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label">Category Name *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Kawaii Washi Tapes"
                  className="form-input"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Category Cover Image</label>

                {form.image_url && (
                  <div style={{ marginBottom: '12px' }}>
                    <div
                      style={{
                        position: 'relative',
                        width: '90px',
                        height: '90px',
                        borderRadius: 'var(--radius-sm)',
                        overflow: 'hidden',
                        border: '1.5px solid var(--border-color)'
                      }}
                    >
                      <img src={form.image_url} alt="Category Cover" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      <button
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, image_url: '' }))}
                        title="Remove Cover Image"
                        style={{
                          position: 'absolute',
                          top: '2px',
                          right: '2px',
                          background: 'rgba(0,0,0,0.6)',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '50%',
                          width: '20px',
                          height: '20px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer'
                        }}
                      >
                        <X size={12} />
                      </button>
                    </div>
                  </div>
                )}

                <div>
                  <label className="btn btn-outline btn-sm" style={{ cursor: uploadingCover ? 'wait' : 'pointer', whiteSpace: 'nowrap' }}>
                    <Upload size={15} />
                    <span>{uploadingCover ? 'Uploading...' : form.image_url ? 'Change Cover Image' : 'Upload Image'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCoverUpload}
                      disabled={uploadingCover}
                      style={{ display: 'none' }}
                    />
                  </label>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Category Number</label>
                <input
                  type="text"
                  value={
                    isEditing
                      ? `#${fixedCategoryNumber ?? 0}`
                      : `#${nextCategoryNumber} (Auto-generated on save)`
                  }
                  className="form-input"
                  readOnly
                  disabled
                  style={{
                    backgroundColor: 'var(--bg-pastel, #FFF5F8)',
                    color: 'var(--text-muted)',
                    cursor: 'not-allowed'
                  }}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Short description of products in this category..."
                  className="form-textarea"
                  rows={3}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn btn-primary">
                  {saving ? 'Saving...' : isEditing ? 'Update Category' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
