import { useEffect, useState, useCallback } from "react";
import toast from "react-hot-toast";
import api from "../services/api";
import { getSocket } from "../services/socket";

/** Buyurtmalarni yuklash + real-time yangilanish */
export function useOrders(params = {}) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get("/admin/orders", { params });
      setOrders(data.data);
    } catch (e) {
      toast.error("Buyurtmalarni yuklashda xato");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(params)]);

  useEffect(() => {
    load();
  }, [load]);

  // Real-time: yangi buyurtma + status o'zgarishi
  useEffect(() => {
    const socket = getSocket();

    const onNew = ({ order }) => {
      toast.success(`Yangi buyurtma: ${order.service?.nameUz || ""}`);
      // ovozli signal
      try {
        new Audio(
          "data:audio/wav;base64,UklGRl9vT19XQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQ=="
        ).play();
      } catch (e) {
        /* ignore */
      }
      setOrders((prev) => [order, ...prev]);
    };

    const onStatus = () => load();

    socket.on("order:new", onNew);
    socket.on("order:status-changed", onStatus);

    return () => {
      socket.off("order:new", onNew);
      socket.off("order:status-changed", onStatus);
    };
  }, [load]);

  return { orders, loading, reload: load };
}
