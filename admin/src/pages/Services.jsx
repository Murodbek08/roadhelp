import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Plus, Pencil, Wrench } from "lucide-react";
import api from "../services/api";
import Table from "../components/Table";
import Modal from "../components/Modal";
import { fmtMoney } from "../utils/format";

const EMPTY = { name: "", nameUz: "", minPrice: 0, maxPrice: 0, description: "" };

export default function Services() {
  const [services, setServices] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);

  const load = async () => {
    const { data } = await api.get("/services");
    setServices(data.data);
  };

  useEffect(() => {
    load();
  }, []);

  const openNew = () => {
    setForm(EMPTY);
    setEditId(null);
    setOpen(true);
  };
  const openEdit = (s) => {
    setForm({
      name: s.name,
      nameUz: s.nameUz,
      minPrice: s.minPrice,
      maxPrice: s.maxPrice,
      description: s.description || "",
    });
    setEditId(s.id);
    setOpen(true);
  };

  const save = async () => {
    const payload = {
      ...form,
      icon: form.icon || "🔧",
      minPrice: Number(form.minPrice),
      maxPrice: Number(form.maxPrice),
    };
    try {
      if (editId) await api.put(`/admin/services/${editId}`, payload);
      else await api.post("/admin/services", payload);
      toast.success("Saqlandi");
      setOpen(false);
      load();
    } catch (e) {
      toast.error(e.response?.data?.error || "Xato");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl md:text-2xl font-bold text-slate-800">Xizmatlar</h2>
        <button
          onClick={openNew}
          className="flex items-center gap-2 bg-primary text-white px-3 md:px-4 py-2 rounded-lg text-sm hover:bg-primaryDark"
        >
          <Plus size={16} />
          <span className="hidden sm:inline">Yangi xizmat</span>
        </button>
      </div>

      <Table
        columns={[
          {
            key: "icon",
            label: "",
            render: () => (
              <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center">
                <Wrench size={15} className="text-slate-500" />
              </div>
            ),
          },
          { key: "nameUz", label: "Nomi" },
          { key: "minPrice", label: "Min narx", render: (r) => fmtMoney(r.minPrice) },
          { key: "maxPrice", label: "Max narx", render: (r) => fmtMoney(r.maxPrice) },
          {
            key: "actions",
            label: "",
            render: (r) => (
              <button
                onClick={(e) => { e.stopPropagation(); openEdit(r); }}
                className="text-slate-400 hover:text-primary"
              >
                <Pencil size={16} />
              </button>
            ),
          },
        ]}
        data={services}
      />

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editId ? "Xizmatni tahrirlash" : "Yangi xizmat"}
        footer={
          <>
            <button onClick={() => setOpen(false)} className="px-4 py-2 text-slate-600 text-sm">
              Bekor
            </button>
            <button onClick={save} className="px-4 py-2 bg-primary text-white rounded-lg text-sm">
              Saqlash
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <Field
            label="Nomi (UZ)"
            value={form.nameUz}
            onChange={(v) => setForm({ ...form, nameUz: v, name: v })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Field
              label="Min narx (so'm)"
              type="number"
              value={form.minPrice}
              onChange={(v) => setForm({ ...form, minPrice: v })}
            />
            <Field
              label="Max narx (so'm)"
              type="number"
              value={form.maxPrice}
              onChange={(v) => setForm({ ...form, maxPrice: v })}
            />
          </div>
          <Field
            label="Tavsif"
            value={form.description}
            onChange={(v) => setForm({ ...form, description: v })}
          />
        </div>
      </Modal>
    </div>
  );
}

function Field({ label, value, onChange, type = "text" }) {
  return (
    <div>
      <label className="block text-sm text-slate-600 mb-1">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
      />
    </div>
  );
}
