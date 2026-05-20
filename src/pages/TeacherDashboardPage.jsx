import { useEffect, useState } from "react";
import { Button } from "@mui/material";
import { CheckCircle, Cancel } from "@mui/icons-material";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuth } from "../context/AuthContext";
import { todayKey } from "../utils/date";
import AppLayout from "../components/AppLayout";

export default function TeacherDashboardPage() {
  const { profile } = useAuth();

  const [teacher, setTeacher] = useState(null);
  const [attendance, setAttendance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const today = todayKey();
  const attendanceId = `${today}_${profile.teacherId}`;

  useEffect(() => {
    async function loadData() {
      setLoading(true);

      const teacherSnap = await getDoc(doc(db, "teachers", profile.teacherId));
      if (teacherSnap.exists()) {
        setTeacher({ id: teacherSnap.id, ...teacherSnap.data() });
      }

      const attendanceSnap = await getDoc(
        doc(db, "teacherAttendance", attendanceId)
      );

      if (attendanceSnap.exists()) {
        setAttendance({
          id: attendanceSnap.id,
          ...attendanceSnap.data(),
        });
      }

      setLoading(false);
    }

    loadData();
  }, [profile.teacherId, attendanceId]);

  async function markAttendance(status) {
    setSaving(true);

    const payload = {
      teacherId: profile.teacherId,
      teacherName: profile.name,
      email: profile.email,
      date: today,
      status,
      markedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(doc(db, "teacherAttendance", attendanceId), payload, {
      merge: true,
    });

    setAttendance(payload);
    setSaving(false);
  }

  if (loading) {
    return (
      <AppLayout title="Teacher Attendance">
        <p className="text-slate-500">Loading...</p>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Teacher Attendance">
      <div className="mx-auto max-w-xl">
        <div className="rounded-3xl bg-white p-5 shadow-sm border">
          <div className="text-center">
            <p className="text-sm text-slate-500">Today</p>
            <h2 className="text-2xl font-bold text-slate-900">{today}</h2>
          </div>

          <div className="mt-6 rounded-2xl bg-slate-50 p-4">
            <p className="text-sm text-slate-500">Teacher</p>
            <h3 className="text-xl font-bold text-slate-900">
              {teacher?.name}
            </h3>
            <p className="text-sm text-slate-500">{teacher?.subject}</p>
            <p className="text-sm text-slate-500">{teacher?.phone}</p>
          </div>

          <div className="mt-6 rounded-2xl border p-4 text-center">
            <p className="text-sm text-slate-500">Today Status</p>

            {attendance?.status ? (
              <h3
                className={`mt-2 text-3xl font-bold capitalize ${
                  attendance.status === "present"
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {attendance.status}
              </h3>
            ) : (
              <h3 className="mt-2 text-2xl font-bold text-yellow-600">
                Not Marked
              </h3>
            )}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Button
              size="large"
              variant="contained"
              color="success"
              startIcon={<CheckCircle />}
              disabled={saving || teacher?.status === "withdrawn"}
              onClick={() => markAttendance("present")}
            >
              Mark Present
            </Button>

            <Button
              size="large"
              variant="contained"
              color="error"
              startIcon={<Cancel />}
              disabled={saving || teacher?.status === "withdrawn"}
              onClick={() => markAttendance("absent")}
            >
              Mark Absent
            </Button>
          </div>

          {teacher?.status === "withdrawn" ? (
            <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-600">
              Your profile is withdrawn. Attendance marking is disabled.
            </p>
          ) : null}
        </div>
      </div>
    </AppLayout>
  );
}