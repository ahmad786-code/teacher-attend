import { useEffect, useMemo, useState } from "react";
import {
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { Button, Chip } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import PersonRemoveIcon from "@mui/icons-material/PersonRemove";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { db } from "../lib/firebase";
import { todayKey, formatDateTime } from "../utils/date";
import AppLayout from "../components/AppLayout";
import StatCard from "../components/StatCard";

export default function AdminDashboardPage() {
  const [teachers, setTeachers] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  const today = todayKey();

  async function loadDashboard() {
    setLoading(true);

    const teachersSnap = await getDocs(collection(db, "teachers"));

    const teachersData = teachersSnap.docs.map((item) => ({
      id: item.id,
      ...item.data(),
    }));

    const attendanceQuery = query(
      collection(db, "teacherAttendance"),
      where("date", "==", today)
    );

    const attendanceSnap = await getDocs(attendanceQuery);

    const attendanceData = attendanceSnap.docs.map((item) => ({
      id: item.id,
      ...item.data(),
    }));

    setTeachers(teachersData);
    setAttendance(attendanceData);
    setLoading(false);
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const rows = useMemo(() => {
    const attendanceMap = new Map();

    attendance.forEach((item) => {
      attendanceMap.set(item.teacherId, item);
    });

    return teachers.map((teacher) => {
      const todayAttendance = attendanceMap.get(teacher.id);

      return {
        id: teacher.id,
        name: teacher.name,
        email: teacher.email,
        phone: teacher.phone,
        subject: teacher.subject,
        teacherStatus: teacher.status || "active",
        admittedDate: teacher.admittedDate || "-",
        withdrawnDate: teacher.withdrawnDate || "-",
        attendanceStatus: todayAttendance?.status || "not_marked",
        markedAt: todayAttendance?.markedAt || null,
      };
    });
  }, [teachers, attendance]);

  const stats = useMemo(() => {
    return {
      totalTeachers: teachers.length,
      present: rows.filter((row) => row.attendanceStatus === "present").length,
      absent: rows.filter((row) => row.attendanceStatus === "absent").length,
      notMarked: rows.filter((row) => row.attendanceStatus === "not_marked")
        .length,
      admittedToday: teachers.filter((teacher) => teacher.admittedDate === today)
        .length,
      withdrawnToday: teachers.filter(
        (teacher) =>
          teacher.status === "withdrawn" && teacher.withdrawnDate === today
      ).length,
    };
  }, [rows, teachers, today]);

  async function markTeacherWithdrawn(teacherId) {
    const confirmWithdraw = window.confirm(
      "Are you sure you want to mark this teacher as withdrawn?"
    );

    if (!confirmWithdraw) return;

    await updateDoc(doc(db, "teachers", teacherId), {
      status: "withdrawn",
      withdrawnDate: today,
      updatedAt: serverTimestamp(),
    });

    await loadDashboard();
  }

  async function reactivateTeacher(teacherId) {
    await updateDoc(doc(db, "teachers", teacherId), {
      status: "active",
      withdrawnDate: "",
      updatedAt: serverTimestamp(),
    });

    await loadDashboard();
  }

  function downloadPdf() {
    const pdf = new jsPDF();
  
    pdf.setFontSize(16);
    pdf.text("Daily Teacher Attendance Report", 14, 15);
  
    pdf.setFontSize(10);
    pdf.text(`Date: ${today}`, 14, 23);
  
    pdf.text(`Total Teachers: ${stats.totalTeachers}`, 14, 31);
    pdf.text(`Present: ${stats.present}`, 14, 37);
    pdf.text(`Absent: ${stats.absent}`, 14, 43);
    pdf.text(`Not Marked: ${stats.notMarked}`, 14, 49);
    pdf.text(`Admitted Today: ${stats.admittedToday}`, 14, 55);
    pdf.text(`Withdrawn Today: ${stats.withdrawnToday}`, 14, 61);
  
    pdf.autoTable({
      startY: 70,
      head: [["Name", "Subject", "Phone", "Status", "Attendance", "Marked At"]],
      body: rows.map((row) => [
        row.name || "-",
        row.subject || "-",
        row.phone || "-",
        row.teacherStatus || "-",
        row.attendanceStatus || "-",
        formatDateTime(row.markedAt),
      ]),
    });
  
    pdf.save(`teacher-attendance-${today}.pdf`);
  }

  const columns = [
    {
      field: "name",
      headerName: "Teacher",
      flex: 1,
      minWidth: 160,
    },
    {
      field: "subject",
      headerName: "Subject",
      flex: 1,
      minWidth: 120,
    },
    {
      field: "phone",
      headerName: "Phone",
      flex: 1,
      minWidth: 140,
    },
    {
      field: "teacherStatus",
      headerName: "Teacher Status",
      flex: 1,
      minWidth: 140,
      renderCell: (params) => (
        <Chip
          size="small"
          label={params.value}
          color={params.value === "active" ? "success" : "error"}
        />
      ),
    },
    {
      field: "attendanceStatus",
      headerName: "Today Attendance",
      flex: 1,
      minWidth: 160,
      renderCell: (params) => {
        const value = params.value;

        if (value === "present") {
          return <Chip size="small" label="Present" color="success" />;
        }

        if (value === "absent") {
          return <Chip size="small" label="Absent" color="error" />;
        }

        return <Chip size="small" label="Not Marked" color="warning" />;
      },
    },
    {
      field: "markedAt",
      headerName: "Marked At",
      flex: 1,
      minWidth: 170,
      valueGetter: (value) => formatDateTime(value),
    },
    {
      field: "actions",
      headerName: "Action",
      minWidth: 190,
      sortable: false,
      renderCell: (params) => {
        const row = params.row;

        if (row.teacherStatus === "withdrawn") {
          return (
            <Button
              size="small"
              variant="outlined"
              onClick={() => reactivateTeacher(row.id)}
            >
              Reactivate
            </Button>
          );
        }

        return (
          <Button
            size="small"
            color="error"
            variant="outlined"
            startIcon={<PersonRemoveIcon />}
            onClick={() => markTeacherWithdrawn(row.id)}
          >
            Withdraw
          </Button>
        );
      },
    },
  ];

  return (
    <AppLayout title="Admin Dashboard">
      
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Daily Teacher Attendance
          </h2>
          <p className="text-sm text-slate-500">Date: {today}</p>
        </div>

        <Button
          variant="contained"
          startIcon={<PictureAsPdfIcon />}
          onClick={downloadPdf}
        >
          Download PDF
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        <StatCard label="Total Teachers" value={stats.totalTeachers} />
        <StatCard label="Present Today" value={stats.present} />
        <StatCard label="Absent Today" value={stats.absent} />
        <StatCard label="Not Marked" value={stats.notMarked} />
        <StatCard label="Admitted Today" value={stats.admittedToday} />
        <StatCard label="Withdrawn Today" value={stats.withdrawnToday} />
      </div>

      <div className="mt-6 rounded-2xl border bg-white p-3 shadow-sm">
        <div style={{ width: "100%" }}>
          <DataGrid
            rows={rows}
            columns={columns}
            loading={loading}
            autoHeight
            pageSizeOptions={[5, 10, 25, 50]}
            initialState={{
              pagination: {
                paginationModel: {
                  pageSize: 10,
                  page: 0,
                },
              },
            }}
            disableRowSelectionOnClick
          />
        </div>
      </div>
    </AppLayout>
  );
}