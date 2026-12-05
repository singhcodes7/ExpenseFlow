import {
  useState,
  useEffect,
  useRef,
  lazy,
  Suspense,
  useCallback,
} from "react";
import {
  LayoutDashboard,
  PieChart,
  ArrowLeftRight,
  Plus,
  IndianRupee,
  Search,
  ArrowLeft,
  Pencil,
  KeyRound,
  LogOut,
  MonitorSmartphone,
  Camera,
  Trophy,
  Layers,
  Receipt,
  Wallet,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Landmark,
} from "lucide-react";
import { formatINR, isCapitalExpense, todayISO } from "./utils/currency";
import Header from "./components/HEADER/Header";
import Expenseform from "./components/EXPENSE FORM/Expenseform";
import IncomeForm from "./components/INCOME/Incomeform";
import IncomeList from "./components/INCOME/IncomeList";
import Expenselist from "./components/EXPENSE LIST/Expenselist";
import styles from "./App.module.css";
import Login from "./components/Login";
import { apiRequest, apiUpload, refreshAccessToken, API_URL } from "./api";
import ResetPassword from "./components/Resetpassword";
import Register from "./components/REGISTER/Register";
import ChangePassword from "./components/Changepassword";
import BudgetCard from "./components/BUDGETS/BudgetCard";
import ProfileCropModal from "./components/PROFILE/ProfileCropModal";
import Toast from "./components/TOAST/Toast";
import ConfirmDialog from "./components/MODALS/ConfirmDialog";
import { useTheme } from "./components/THEME/useTheme";
const Expensechart = lazy(
  () => import("./components/EXPENSE CHART/Expensechart"),
);
const NAV_ITEMS = [
  { id: "overview", Icon: LayoutDashboard, label: "Overview", short: "Home" },
  { id: "analytics", Icon: PieChart, label: "Analytics", short: "Analytics" },
  { id: "add-expense", Icon: Plus, label: "Add expense", short: "Add" },
  {
    id: "transactions",
    Icon: ArrowLeftRight,
    label: "Transactions",
    short: "Activity",
  },
  { id: "income", Icon: IndianRupee, label: "Income", short: "Income" },
];

const getInitials = (name) =>
  (name || "EF")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

const resolveAvatar = (path) =>
  path?.startsWith("http") ? path : `${API_URL}${path}`;

function App() {
  const { darkMode, toggleDarkMode } = useTheme();
  const [includeCapital, setIncludeCapital] = useState(false);
  const [showLogoutAllModal, setShowLogoutAllModal] = useState(false);
  const [loggingOutAll, setLoggingOutAll] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [user, setUser] = useState(null);
  const [editedProfileName, setEditedProfileName] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);
  const [dateRangeFilter, setDateRangeFilter] = useState("all");
  // Sidebar highlight follows the section currently in view
  const [activeSection, setActiveSection] = useState("overview");
  const navLocked = useRef(false);
  const [showCropModal, setShowCropModal] = useState(false);
  const [tempImageSrc, setTempImageSrc] = useState("");
  const [isEditingName, setIsEditingName] = useState(false);

  // Confirm dialog state
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    title: "",
    message: "",
    confirmText: "Confirm",
    danger: false,
    onConfirm: null,
  });
  const handleNavClick = (id) => {
    // ignore scroll updates while the smooth scroll is running
    navLocked.current = true;
    setTimeout(() => {
      navLocked.current = false;
    }, 1000);
    setActiveSection(id);
  };

  useEffect(() => {
    if (!user || showProfile) return;

    const sectionIds = ["overview", "analytics", "transactions", "income"];
    let ticking = false;

    const update = () => {
      ticking = false;
      if (navLocked.current) return;

      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4;

      let current = sectionIds[0];
      if (atBottom) {
        current = sectionIds[sectionIds.length - 1];
      } else {
        for (const id of sectionIds) {
          const el = document.getElementById(id);
          if (el && el.getBoundingClientRect().top <= 120) current = id;
        }
      }

      setActiveSection((prev) =>
        (prev === "add-expense" ? "analytics" : prev) === current
          ? prev
          : current,
      );
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [user, showProfile]);
  const [emailVerified, setEmailVerified] = useState(
    new URLSearchParams(window.location.search).get("verified") === "success",
  );

  const [toast, setToast] = useState({
    message: "",
    type: "success",
  });

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });
  }, []);

  const clearToast = useCallback(() => {
    setToast({ message: "", type: "success" });
  }, []);

  const [selectedProfileImage, setSelectedProfileImage] = useState(null);
  const [profileImagePreview, setProfileImagePreview] = useState("");
  useEffect(() => {
    return () => {
      if (profileImagePreview) {
        URL.revokeObjectURL(profileImagePreview);
      }
    };
  }, [profileImagePreview]);
  const [profileImageUploading, setProfileImageUploading] = useState(false);

  const [expensesLoading, setExpensesLoading] = useState(false);
  const [expensesError, setExpensesError] = useState("");
  const [expenses, setExpenses] = useState([]);

  const [income, setIncome] = useState([]);
  const [incomeLoading, setIncomeLoading] = useState(false);
  const [incomeError, setIncomeError] = useState("");

  const [incomeCategories, setIncomeCategories] = useState([]);
  const [, setIncomeCategoriesLoading] = useState(false);
  const [, setIncomeCategoriesError] = useState("");

  const [incomeSummary, setIncomeSummary] = useState(null);

  const [categories, setCategories] = useState([]);
  const [, setCategoriesLoading] = useState(false);
  const [, setCategoriesError] = useState("");

  const [showChangePassword, setShowChangePassword] = useState(false);

  const [searchterm, setsearchterm] = useState("");
  const [sortoption, setsortoption] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");

  const [editingId, setEditingId] = useState(null);
  const [editedName, setEditedName] = useState("");
  const [editedAmount, setEditedAmount] = useState("");
  const [editedCategory, setEditedCategory] = useState("");
  const [editedDate, setEditedDate] = useState("");
  const [incomeEditingId, setIncomeEditingId] = useState(null);
  const [incomeEditedName, setIncomeEditedName] = useState("");
  const [incomeEditedAmount, setIncomeEditedAmount] = useState("");
  const [incomeEditedCategory, setIncomeEditedCategory] = useState("");
  const [incomeEditedDate, setIncomeEditedDate] = useState("");

  const loadCategories = async () => {
    setCategoriesLoading(true);
    setCategoriesError("");

    try {
      const data = await apiRequest("/categories");
      setCategories(data.categories ?? []);
    } catch (error) {
      setCategoriesError(error.message || "Failed to load categories");
    } finally {
      setCategoriesLoading(false);
    }
  };

  const loadExpenses = async () => {
    setExpensesLoading(true);
    setExpensesError("");

    try {
      const data = await apiRequest("/expenses");
      setExpenses(data.expenses);
    } catch (error) {
      const message =
        error.message || "Unable to load expenses. Please try again.";

      setExpensesError(message);
      showToast(message, "error");
      throw error;
    } finally {
      setExpensesLoading(false);
    }
  };

  const loadIncome = async () => {
    setIncomeLoading(true);
    setIncomeError("");

    try {
      const data = await apiRequest("/income");
      setIncome(data.income ?? []);
    } catch (error) {
      const message = error.message || "Failed to load income.";
      setIncomeError(message);
      showToast(message, "error");
    } finally {
      setIncomeLoading(false);
    }
  };

  const loadIncomeCategories = async () => {
    setIncomeCategoriesLoading(true);
    setIncomeCategoriesError("");

    try {
      const data = await apiRequest("/income-categories");
      setIncomeCategories(data.categories ?? []);
    } catch (error) {
      const message = error.message || "Failed to load income categories.";
      setIncomeCategoriesError(message);
      showToast(message, "error");
    } finally {
      setIncomeCategoriesLoading(false);
    }
  };

  const loadIncomeSummary = async () => {
    try {
      const data = await apiRequest("/income/summary");
      setIncomeSummary(data);
    } catch (error) {
      console.error("Failed to load income summary:", error);
    }
  };

  const handleLogin = async (loggedInUser) => {
    setUser(loggedInUser);

    // Fetch fresh profile data immediately so profile_picture is populated on login
    try {
      const profileData = await apiRequest("/profile");
      if (profileData && profileData.user) {
        setUser(profileData.user);
      }
    } catch (err) {
      console.error("Failed to fetch profile on login:", err);
    }

    await Promise.all([
      loadExpenses(),
      loadCategories(),
      loadIncome(),
      loadIncomeCategories(),
      loadIncomeSummary(),
    ]);
  };

  const handleLogout = async () => {
    try {
      await apiRequest("/logout", {
        method: "POST",
      });
    } catch {
      showToast(
        "Unable to confirm logout with the server. Please try again.",
        "error",
      );
      return;
    }

    localStorage.removeItem("accessToken");
    setUser(null);
    setExpenses([]);
    setIncome([]);
    setIncomeCategories([]);
    setIncomeSummary(null);
    setIncomeError("");
    setIncomeCategoriesError("");
    setShowProfile(false);
    setShowChangePassword(false);
    setShowRegister(false);
    setsearchterm("");
  };

  const handleLogoutAll = async () => {
    try {
      await apiRequest("/logout-all", {
        method: "POST",
      });

      localStorage.removeItem("accessToken");
      setUser(null);
      setExpenses([]);
      setIncome([]);
      setIncomeCategories([]);
      setIncomeSummary(null);
      setIncomeError("");
      setIncomeCategoriesError("");
      setShowProfile(false);
      setShowChangePassword(false);
      setShowRegister(false);
      setsearchterm("");
      setsortoption("");
    } catch (error) {
      showToast(
        error.message ||
          "Unable to log out from all devices. Please try again.",
        "error",
      );
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();

    const name = editedProfileName.trim();

    if (!name) {
      showToast("Name cannot be empty.", "error");
      return;
    }

    if (profileSaving) return;

    setProfileSaving(true);

    try {
      const data = await apiRequest("/profile", {
        method: "PATCH",
        body: JSON.stringify({ name }),
      });

      setUser(data.user);
      setEditedProfileName(data.user.name);
      setIsEditingName(false);
      showToast("Profile updated successfully.");
    } catch (error) {
      showToast(
        error.message || "Unable to update your profile. Please try again.",
        "error",
      );
    } finally {
      setProfileSaving(false);
    }
  };

  const handleProfilePictureUpload = async () => {
    if (!selectedProfileImage || profileImageUploading) return;

    setProfileImageUploading(true);

    try {
      const formData = new FormData();
      formData.append("profilePicture", selectedProfileImage);

      const data = await apiUpload("/profile-picture", formData);

      setUser(data.user);
      setSelectedProfileImage(null);
      setProfileImagePreview("");

      showToast("Profile picture updated successfully.");
    } catch (error) {
      showToast(error.message || "Unable to upload profile picture.", "error");
    } finally {
      setProfileImageUploading(false);
    }
  };

  const handleRemoveProfilePicture = async () => {
    try {
      const data = await apiRequest("/profile-picture", {
        method: "DELETE",
      });

      setUser(data.user);
      setSelectedProfileImage(null);
      setProfileImagePreview("");

      showToast("Profile picture removed successfully.");
    } catch (error) {
      showToast(error.message || "Unable to remove profile picture.", "error");
    }
  };

  useEffect(() => {
    localStorage.setItem("darkMode", JSON.stringify(darkMode));
  }, [darkMode]);

  useEffect(() => {
    let active = true;

    const checkSession = async () => {
      try {
        const token = await refreshAccessToken();

        if (!token || !active) return;

        const data = await apiRequest("/profile");

        if (!active) return;

        setUser(data.user);
        await Promise.all([
          loadExpenses(),
          loadCategories(),
          loadIncome(),
          loadIncomeCategories(),
          loadIncomeSummary(),
        ]);
      } catch {
        if (active) {
          localStorage.removeItem("accessToken");
        }
      } finally {
        if (active) {
          setAuthChecking(false);
        }
      }
    };

    checkSession();

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const handleIncomeUpdate = () => {
      loadIncomeSummary();
    };

    window.addEventListener("income-updated", handleIncomeUpdate);

    return () => {
      window.removeEventListener("income-updated", handleIncomeUpdate);
    };
  }, []);

  const startEditing = (expense) => {
    setEditingId(expense.id);
    setEditedName(expense.name);
    setEditedAmount(String(expense.amount));
    setEditedCategory(expense.category);
    setEditedDate(expense.created_at ? expense.created_at.slice(0, 10) : "");
  };

  const startIncomeEditing = (item) => {
    setIncomeEditingId(item.id);
    setIncomeEditedName(item.name);
    setIncomeEditedAmount(String(item.amount));
    setIncomeEditedCategory(item.category);
    setIncomeEditedDate(item.created_at ? item.created_at.slice(0, 10) : "");
  };

  const confirmDeleteExpense = (id, expenseName) => {
    setConfirmDialog({
      isOpen: true,
      title: "Delete expense",
      message: `Are you sure you want to delete the expense "${expenseName}"? This action cannot be undone.`,
      confirmText: "Delete",
      danger: true,
      onConfirm: async () => {
        try {
          await apiRequest(`/expenses/${id}`, {
            method: "DELETE",
          });

          setExpenses((previous) =>
            previous.filter((expense) => expense.id !== id),
          );

          showToast("Expense deleted successfully!");
        } catch (error) {
          showToast(error.message || "Failed to delete expense.", "error");
        } finally {
          setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
        }
      },
    });
  };

  const confirmDeleteIncome = (id, incomeName) => {
    setConfirmDialog({
      isOpen: true,
      title: "Delete income",
      message: `Are you sure you want to delete the income entry "${incomeName}"? This action cannot be undone.`,
      confirmText: "Delete",
      danger: true,
      onConfirm: async () => {
        try {
          await apiRequest(`/income/${id}`, {
            method: "DELETE",
          });

          setIncome((prevIncome) =>
            prevIncome.filter((item) => item.id !== id),
          );

          if (incomeEditingId === id) {
            setIncomeEditingId(null);
          }

          await loadIncomeSummary();

          showToast("Income deleted successfully.");
        } catch (error) {
          showToast(error.message || "Unable to delete income.", "error");
        } finally {
          setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
        }
      },
    });
  };

  const saveExpense = async (id) => {
    if (!editedName.trim() || !editedAmount || Number(editedAmount) <= 0) {
      showToast("Please enter valid expense details.", "error");
      return;
    }
    if (editedDate && editedDate > todayISO()) {
      showToast("Date can't be in the future.", "error");
      return;
    }
    const originalDate = expenses
      .find((expense) => expense.id === id)
      ?.created_at?.slice(0, 10);
    try {
      const data = await apiRequest(`/expenses/${id}`, {
        method: "PUT",
        body: JSON.stringify({
          name: editedName.trim(),
          amount: Number(editedAmount),
          category: editedCategory,
          created_at:
            editedDate && editedDate !== originalDate
              ? `${editedDate}T12:00:00.000Z`
              : undefined,
        }),
      });

      setExpenses((previousExpenses) =>
        previousExpenses.map((expense) =>
          expense.id === id ? data.expense : expense,
        ),
      );

      setEditingId(null);
      showToast("Expense updated successfully!");
    } catch (error) {
      showToast(error.message || "Failed to update expense.", "error");
    }
  };

  const saveIncome = async (id) => {
    if (
      !incomeEditedName.trim() ||
      !incomeEditedAmount ||
      !incomeEditedCategory
    ) {
      showToast("Please complete all required fields.", "error");
      return;
    }

    if (
      !Number.isFinite(Number(incomeEditedAmount)) ||
      Number(incomeEditedAmount) <= 0
    ) {
      showToast("Enter a valid amount greater than zero.", "error");
      return;
    }
    if (incomeEditedDate && incomeEditedDate > todayISO()) {
      showToast("Date can't be in the future.", "error");
      return;
    }
    const originalDate = income
      .find((item) => item.id === id)
      ?.created_at?.slice(0, 10);
    try {
      const data = await apiRequest(`/income/${id}`, {
        method: "PUT",
        body: JSON.stringify({
          name: incomeEditedName.trim(),
          amount: Number(incomeEditedAmount),
          category: incomeEditedCategory,
          created_at:
            incomeEditedDate && incomeEditedDate !== originalDate
              ? `${incomeEditedDate}T12:00:00.000Z`
              : undefined,
        }),
      });

      setIncome((prevIncome) =>
        prevIncome
          .map((item) => (item.id === id ? data.income : item))
          .sort((a, b) => new Date(b.created_at) - new Date(a.created_at)),
      );

      setIncomeEditingId(null);

      await loadIncomeSummary();

      showToast("Income updated successfully.");
    } catch (error) {
      showToast(error.message || "Unable to update income.", "error");
    }
  };

  if (authChecking) {
    return (
      <div className={styles.bootScreen} role="status" aria-live="polite">
        <span className={styles.bootMark} aria-hidden="true">
          <IndianRupee size={22} strokeWidth={2.4} />
        </span>
        <p>Checking your session...</p>
      </div>
    );
  }

  const params = new URLSearchParams(window.location.search);
  const resetToken = params.get("token");
  const isResetPage = window.location.pathname === "/reset-password";

  if (isResetPage) {
    return (
      <ResetPassword
        token={resetToken || ""}
        onBack={() => {
          window.history.replaceState({}, "", "/");
          window.location.href = "/";
        }}
      />
    );
  }

  if (emailVerified) {
    return (
      <main className={styles.verificationPage}>
        <section className={styles.verificationCard}>
          <span className={styles.verificationIcon} aria-hidden="true">
            <CheckCircle2 size={28} />
          </span>
          <p className={styles.eyebrow}>ExpenseFlow account</p>
          <h1>Email verified</h1>
          <p className={styles.verificationMessage}>
            Your email address has been verified successfully. Your account is
            ready to use.
          </p>
          <button
            type="button"
            className={styles.primaryButton}
            onClick={() => {
              window.history.replaceState({}, "", "/");
              setEmailVerified(false);
            }}
          >
            Continue to sign in
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </section>
      </main>
    );
  }

  if (!user) {
    if (showRegister) {
      return <Register onBackToLogin={() => setShowRegister(false)} />;
    }

    return (
      <Login onLogin={handleLogin} onRegister={() => setShowRegister(true)} />
    );
  }

  const closeConfirmDialog = () =>
    setConfirmDialog((prev) => ({ ...prev, isOpen: false }));

  const confirmDialogElement = (
    <ConfirmDialog
      isOpen={confirmDialog.isOpen}
      onClose={closeConfirmDialog}
      onConfirm={confirmDialog.onConfirm}
      title={confirmDialog.title}
      message={confirmDialog.message}
      confirmText={confirmDialog.confirmText}
      danger={confirmDialog.danger}
      loading={false}
    />
  );

  const toastElement = toast.message ? (
    <Toast message={toast.message} type={toast.type} onClose={clearToast} />
  ) : null;

  if (showProfile) {
    if (showChangePassword) {
      return (
        <div
          className={`${darkMode ? styles.dark : styles.light} ${styles.pageShell}`}
        >
          <Header darkMode={darkMode} onToggleTheme={toggleDarkMode} />
          {toastElement}
          <main className={`${styles.main} ${styles.narrowMain}`}>
            <button
              type="button"
              className={styles.backButton}
              onClick={() => setShowChangePassword(false)}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Back to profile
            </button>
            <ChangePassword
              onBack={() => setShowChangePassword(false)}
              onPasswordChanged={() => {
                sessionStorage.removeItem("accessToken");
                setUser(null);
                setExpenses([]);
                setShowChangePassword(false);
                setShowProfile(false);
                setShowRegister(false);
              }}
            />
          </main>
        </div>
      );
    }

    const profileName = user.name || "ExpenseFlow User";
    const profileEmail = user.email || "Email unavailable";
    const initials = getInitials(profileName);

    return (
      <div
        className={`${darkMode ? styles.dark : styles.light} ${styles.pageShell}`}
      >
        <Header darkMode={darkMode} onToggleTheme={toggleDarkMode} />

        {toastElement}

        <main className={`${styles.main} ${styles.narrowMain}`}>
          <button
            type="button"
            className={styles.backButton}
            onClick={() => setShowProfile(false)}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to dashboard
          </button>

          <header className={styles.pageHeading}>
            <p className={styles.eyebrow}>Account settings</p>
            <h1 className={styles.pageTitle}>Your profile</h1>
            <p className={styles.pageSubtitle}>
              Manage your personal details and account security.
            </p>
          </header>

          <section className={styles.profileHero} aria-label="Profile photo">
            <div className={styles.profileAvatar}>
              {profileImagePreview ? (
                <img src={profileImagePreview} alt="Selected profile preview" />
              ) : user.profile_picture ? (
                <img
                  src={resolveAvatar(user.profile_picture)}
                  alt={`${profileName}'s profile`}
                />
              ) : (
                <span aria-hidden="true">{initials || "EF"}</span>
              )}
            </div>

            <div className={styles.profileHeroInfo}>
              <h2 className={styles.profileName}>{profileName}</h2>
              <p className={styles.profileEmail}>{profileEmail}</p>
            </div>

            <div className={styles.profileImageControls}>
              <label className={styles.secondaryButton}>
                <Camera size={16} aria-hidden="true" />
                {selectedProfileImage ? "Choose another" : "Upload photo"}
                <input
                  id="profile-picture"
                  name="profilePicture"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  disabled={profileImageUploading}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";

                    if (!file) return;

                    if (
                      !["image/jpeg", "image/png", "image/webp"].includes(
                        file.type,
                      )
                    ) {
                      showToast("Choose a JPG, PNG, or WEBP image.", "error");
                      return;
                    }

                    if (file.size > 5 * 1024 * 1024) {
                      showToast("Image must be 5 MB or smaller.", "error");
                      return;
                    }

                    const reader = new FileReader();
                    reader.onload = () => {
                      setTempImageSrc(reader.result);
                      setShowCropModal(true);
                    };
                    reader.readAsDataURL(file);
                  }}
                />
              </label>

              {selectedProfileImage && (
                <button
                  className={styles.primaryButton}
                  type="button"
                  disabled={profileImageUploading}
                  onClick={handleProfilePictureUpload}
                >
                  {profileImageUploading ? "Uploading..." : "Save photo"}
                </button>
              )}

              {profileImagePreview && (
                <button
                  type="button"
                  className={styles.textButton}
                  onClick={() => {
                    setSelectedProfileImage(null);
                    setProfileImagePreview("");
                  }}
                >
                  Cancel
                </button>
              )}

              {user.profile_picture && !selectedProfileImage && (
                <button
                  className={styles.textButtonDanger}
                  type="button"
                  onClick={() =>
                    setConfirmDialog({
                      isOpen: true,
                      title: "Remove profile photo?",
                      message:
                        "Your photo will be deleted and replaced with your initials.",
                      confirmText: "Remove photo",
                      danger: true,
                      onConfirm: async () => {
                        await handleRemoveProfilePicture();
                        closeConfirmDialog();
                      },
                    })
                  }
                >
                  Remove photo
                </button>
              )}
            </div>
          </section>

          <section
            className={styles.settingsCard}
            aria-labelledby="personal-details-title"
          >
            <div className={styles.settingsHeading}>
              <p className={styles.eyebrow}>Personal details</p>
              <h2 id="personal-details-title">Profile information</h2>
            </div>

            <div className={styles.settingsRow}>
              <div className={styles.settingsMeta}>
                <label
                  htmlFor="profile-name-input"
                  className={styles.settingsLabel}
                >
                  Full name
                </label>
                {isEditingName ? (
                  <input
                    id="profile-name-input"
                    type="text"
                    className={styles.inlineInput}
                    value={editedProfileName}
                    onChange={(e) => setEditedProfileName(e.target.value)}
                    maxLength={80}
                    autoFocus
                    disabled={profileSaving}
                    aria-invalid={!editedProfileName.trim()}
                    aria-describedby={
                      !editedProfileName.trim()
                        ? "profile-name-error"
                        : undefined
                    }
                  />
                ) : (
                  <span className={styles.settingsValue}>
                    {user.name || "ExpenseFlow User"}
                  </span>
                )}
                {isEditingName && !editedProfileName.trim() && (
                  <span
                    id="profile-name-error"
                    className={styles.inlineError}
                    role="alert"
                  >
                    Name cannot be empty.
                  </span>
                )}
              </div>

              {!isEditingName ? (
                <button
                  type="button"
                  className={styles.secondaryButton}
                  onClick={() => {
                    setEditedProfileName(user.name || "");
                    setIsEditingName(true);
                  }}
                  aria-label="Edit full name"
                >
                  <Pencil size={15} aria-hidden="true" />
                  Edit
                </button>
              ) : (
                <div className={styles.inlineActions}>
                  <button
                    type="button"
                    className={styles.textButton}
                    onClick={() => setIsEditingName(false)}
                    disabled={profileSaving}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className={styles.primaryButton}
                    onClick={async (e) => {
                      await handleProfileUpdate(e);
                    }}
                    disabled={profileSaving || !editedProfileName.trim()}
                  >
                    {profileSaving ? "Saving..." : "Save"}
                  </button>
                </div>
              )}
            </div>

            <div className={styles.settingsRow}>
              <div className={styles.settingsMeta}>
                <span className={styles.settingsLabel}>Email</span>
                <span className={styles.settingsValue}>{profileEmail}</span>
              </div>
            </div>
          </section>

          <section
            className={styles.settingsCard}
            aria-labelledby="security-title"
          >
            <div className={styles.settingsHeading}>
              <p className={styles.eyebrow}>Account security</p>
              <h2 id="security-title">Security</h2>
            </div>

            <div className={styles.settingsRow}>
              <span className={styles.settingsIcon} aria-hidden="true">
                <KeyRound size={18} />
              </span>
              <div className={styles.settingsMeta}>
                <strong className={styles.settingsValue}>Password</strong>
                <p className={styles.settingsHint}>
                  Update your password to keep your account secure.
                </p>
              </div>
              <button
                type="button"
                className={styles.secondaryButton}
                onClick={() => setShowChangePassword(true)}
              >
                Change password
              </button>
            </div>

            <div className={styles.settingsRow}>
              <span className={styles.settingsIcon} aria-hidden="true">
                <MonitorSmartphone size={18} />
              </span>
              <div className={styles.settingsMeta}>
                <strong className={styles.settingsValue}>
                  Active sessions
                </strong>
                <p className={styles.settingsHint}>
                  Sign out from every device where your account is active.
                </p>
              </div>
              <button
                type="button"
                className={styles.dangerButton}
                onClick={() => setShowLogoutAllModal(true)}
              >
                Log out all devices
              </button>
            </div>

            <div className={styles.settingsRow}>
              <span className={styles.settingsIcon} aria-hidden="true">
                <LogOut size={18} />
              </span>
              <div className={styles.settingsMeta}>
                <strong className={styles.settingsValue}>Sign out</strong>
                <p className={styles.settingsHint}>
                  Sign out of this session only.
                </p>
              </div>
              <button
                type="button"
                className={styles.secondaryButton}
                onClick={handleLogout}
              >
                Log out
              </button>
            </div>
          </section>

          <ConfirmDialog
            isOpen={showLogoutAllModal}
            onClose={() => setShowLogoutAllModal(false)}
            onConfirm={async () => {
              setLoggingOutAll(true);
              await handleLogoutAll();
              setLoggingOutAll(false);
              setShowLogoutAllModal(false);
            }}
            title="Log out from all devices?"
            message="This will end every active session associated with your account, including this one."
            confirmText={loggingOutAll ? "Logging out..." : "Yes, log out"}
            danger
            loading={loggingOutAll}
          />

          {confirmDialogElement}

          {showCropModal && (
            <ProfileCropModal
              imgSrc={tempImageSrc}
              onCancel={() => {
                setShowCropModal(false);
                setTempImageSrc("");
              }}
              onCropComplete={(croppedFile) => {
                setSelectedProfileImage(croppedFile);
                setProfileImagePreview(URL.createObjectURL(croppedFile));
                setShowCropModal(false);
                setTempImageSrc("");
              }}
            />
          )}

          <footer className={styles.footer}>
            ExpenseFlow · Your finances, organized.
          </footer>
        </main>
      </div>
    );
  }

  const statExpenses = includeCapital
    ? expenses
    : expenses.filter((item) => !isCapitalExpense(item));
  const capitalCount = expenses.filter((item) => isCapitalExpense(item)).length;

  const totalSpent = statExpenses.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0,
  );

  const largestExpense = statExpenses.reduce(
    (largest, item) =>
      Number(item.amount) > Number(largest?.amount || 0) ? item : largest,
    null,
  );

  const categoryCount = new Set(statExpenses.map((item) => item.category)).size;

  const totalIncome = income.reduce(
    (total, item) => total + Number(item.amount),
    0,
  );
  const monthlyIncome = Number(incomeSummary?.summary?.monthly_income ?? 0);
  const incomeTransactionCount = income.length;

  const now = new Date();
  const monthlySpent = expenses
    .filter((item) => {
      if (!item.created_at) return false;
      const d = new Date(item.created_at);
      const isThisMonth =
        d.getMonth() === now.getMonth() &&
        d.getFullYear() === now.getFullYear();
      return isThisMonth && !isCapitalExpense(item);
    })
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthSpent = expenses
    .filter((item) => {
      if (!item.created_at) return false;
      const d = new Date(item.created_at);
      const isLastMonth =
        d.getMonth() === lastMonthDate.getMonth() &&
        d.getFullYear() === lastMonthDate.getFullYear();
      return isLastMonth && !isCapitalExpense(item);
    })
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const spendingDiff = monthlySpent - lastMonthSpent;
  const spendingPercentChange =
    lastMonthSpent > 0
      ? Math.round((Math.abs(spendingDiff) / lastMonthSpent) * 100)
      : 0;
  const greetingName = (user.name || "there").trim().split(/\s+/)[0];
  const netThisMonth = monthlyIncome - monthlySpent;

  const filteredexpenses = expenses.filter((expense) => {
    const matchesSearch = expense.name
      .toLowerCase()
      .includes(searchterm.toLowerCase());
    const matchesCategory =
      filterCategory === "All" || expense.category === filterCategory;

    let matchesDate = true;
    if (expense.created_at) {
      const expenseDate = new Date(expense.created_at);

      if (dateRangeFilter === "today") {
        matchesDate =
          expenseDate.getDate() === now.getDate() &&
          expenseDate.getMonth() === now.getMonth() &&
          expenseDate.getFullYear() === now.getFullYear();
      } else if (dateRangeFilter === "thisWeek") {
        const startOfWeek = new Date(now);
        const day = startOfWeek.getDay();
        const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1);
        startOfWeek.setDate(diff);
        startOfWeek.setHours(0, 0, 0, 0);
        matchesDate = expenseDate >= startOfWeek;
      } else if (dateRangeFilter === "thisMonth") {
        matchesDate =
          expenseDate.getMonth() === now.getMonth() &&
          expenseDate.getFullYear() === now.getFullYear();
      } else if (dateRangeFilter === "last30") {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(now.getDate() - 30);
        matchesDate = expenseDate >= thirtyDaysAgo;
      } else if (dateRangeFilter === "thisYear") {
        matchesDate = expenseDate.getFullYear() === now.getFullYear();
      }
    }

    return matchesSearch && matchesCategory && matchesDate;
  });

  const sortedExpenses = [...filteredexpenses];

  if (sortoption === "amountAsc") {
    sortedExpenses.sort((a, b) => Number(a.amount) - Number(b.amount));
  } else if (sortoption === "amountDesc") {
    sortedExpenses.sort((a, b) => Number(b.amount) - Number(a.amount));
  } else if (sortoption === "nameAsc") {
    sortedExpenses.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortoption === "nameDesc") {
    sortedExpenses.sort((a, b) => b.name.localeCompare(a.name));
  }

  const DATE_RANGE_LABELS = {
    all: "All time",
    today: "Today",
    thisWeek: "This week",
    thisMonth: "This month",
    last30: "Last 30 days",
    thisYear: "This year",
  };

  const openProfile = () => {
    setEditedProfileName(user.name || "");
    setShowProfile(true);
  };

  return (
    <div
      className={`${darkMode ? styles.dark : styles.light} ${styles.appShell}`}
    >
      <a href="#main-content" className={styles.skipLink}>
        Skip to content
      </a>

      <aside className={styles.sidebar} aria-label="Sidebar">
        <button
          type="button"
          className={styles.sidebarBrand}
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="ExpenseFlow, scroll to top"
        >
          <span className={styles.brandMark} aria-hidden="true">
            <IndianRupee size={16} strokeWidth={2.4} />
          </span>
          <span>
            Expense<span className={styles.brandAccent}>Flow</span>
          </span>
        </button>

        <nav className={styles.sideNav} aria-label="Main navigation">
          {NAV_ITEMS.map(({ id, Icon, label }) => (
            <a
              key={id}
              href={`#${id}`}
              className={`${styles.navLink} ${activeSection === id ? styles.navActive : ""}`}
              aria-current={activeSection === id ? "location" : undefined}
              onClick={() => handleNavClick(id)}
            >
              <Icon size={18} aria-hidden="true" />
              {label}
            </a>
          ))}
        </nav>

        <button
          type="button"
          className={styles.sideProfile}
          onClick={openProfile}
        >
          {user?.profile_picture ? (
            <img
              src={resolveAvatar(user.profile_picture)}
              alt=""
              className={styles.sideAvatarImg}
            />
          ) : (
            <span className={styles.sideAvatar} aria-hidden="true">
              {getInitials(user?.name)}
            </span>
          )}
          <span className={styles.sideUser}>
            <strong>{user?.name || "My account"}</strong>
            <small>View profile</small>
          </span>
          <ChevronRight
            size={16}
            aria-hidden="true"
            className={styles.sideChevron}
          />
        </button>
      </aside>

      <div className={styles.workspace}>
        <Header
          darkMode={darkMode}
          onToggleTheme={toggleDarkMode}
          onOpenProfile={openProfile}
          compact
          avatarSrc={
            user?.profile_picture
              ? resolveAvatar(user.profile_picture)
              : undefined
          }
          initials={getInitials(user?.name)}
        />
        {toastElement}

        <main id="main-content" className={styles.main}>
          <section
            id="overview"
            className={styles.overview}
            aria-labelledby="overview-title"
          >
            <div className={styles.overviewHeading}>
              <div>
                <p className={styles.eyebrow}>
                  {now.toLocaleDateString("en-IN", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                  })}
                </p>
                <h1 id="overview-title" className={styles.pageTitle}>
                  Good to see you, {greetingName}.
                </h1>
              </div>

              <label className={styles.capitalToggle}>
                <input
                  type="checkbox"
                  role="switch"
                  className={styles.switchInput}
                  checked={includeCapital}
                  onChange={(e) => setIncludeCapital(e.target.checked)}
                  aria-describedby="capital-toggle-hint"
                />
                <span className={styles.switchTrack} aria-hidden="true">
                  <span className={styles.switchThumb} />
                </span>
                <span className={styles.toggleText}>
                  <strong>Include capital assets</strong>
                  <small id="capital-toggle-hint">
                    {capitalCount > 0
                      ? `${capitalCount} ${capitalCount === 1 ? "asset" : "assets"} such as cars or investments`
                      : "Cars, investments and other big buys"}
                  </small>
                </span>
              </label>
            </div>

            <div className={styles.overviewGrid}>
              <BudgetCard totalSpent={monthlySpent} showToast={showToast} />

              <div className={styles.statGrid} aria-label="Expense summary">
                <article className={styles.statCard}>
                  <div className={styles.statTop}>
                    <span>
                      {includeCapital ? "Total spent" : "Operating spend"}
                    </span>
                    <span className={styles.statIcon} aria-hidden="true">
                      <IndianRupee size={16} />
                    </span>
                  </div>
                  <strong className={styles.statValue}>
                    {formatINR(totalSpent, { whole: true })}
                  </strong>
                  <span
                    className={`${styles.statFoot} ${
                      lastMonthSpent === 0
                        ? ""
                        : spendingDiff <= 0
                          ? styles.trendGood
                          : styles.trendBad
                    }`}
                  >
                    {lastMonthSpent === 0
                      ? `${formatINR(monthlySpent, { whole: true })} this month`
                      : `${spendingPercentChange}% ${spendingDiff <= 0 ? "less" : "more"} than last month`}
                  </span>
                </article>

                <article className={styles.statCard}>
                  <div className={styles.statTop}>
                    <span>Net this month</span>
                    <span className={styles.statIcon} aria-hidden="true">
                      <Wallet size={16} />
                    </span>
                  </div>
                  <strong
                    className={`${styles.statValue} ${netThisMonth < 0 ? styles.negative : ""}`}
                  >
                    {formatINR(netThisMonth, { whole: true })}
                  </strong>
                  <span className={styles.statFoot}>
                    {formatINR(monthlyIncome, { whole: true })} in ·{" "}
                    {formatINR(monthlySpent, { whole: true })} out
                  </span>
                </article>

                <article className={styles.statCard}>
                  <div className={styles.statTop}>
                    <span>Transactions</span>
                    <span className={styles.statIcon} aria-hidden="true">
                      <Receipt size={16} />
                    </span>
                  </div>
                  <strong className={styles.statValue}>
                    {statExpenses.length}
                  </strong>
                  <span className={styles.statFoot}>
                    {categoryCount} of {categories.length} categories used
                  </span>
                </article>

                <article className={styles.statCard}>
                  <div className={styles.statTop}>
                    <span>Largest expense</span>
                    <span className={styles.statIcon} aria-hidden="true">
                      <Trophy size={16} />
                    </span>
                  </div>
                  <strong className={styles.statValue}>
                    {formatINR(largestExpense ? largestExpense.amount : 0, {
                      whole: true,
                    })}
                  </strong>
                  <span className={styles.statFoot}>
                    {largestExpense
                      ? `${largestExpense.name} · ${largestExpense.category}`
                      : "Add your first expense"}
                  </span>
                </article>
              </div>
            </div>
          </section>

          <section
            id="analytics"
            className={styles.splitGrid}
            aria-label="Analytics and new expense"
          >
            <div className={styles.panel}>
              <div className={styles.panelHeading}>
                <div>
                  <p className={styles.eyebrow}>Spending overview</p>
                </div>
                <span className={styles.panelBadge}>
                  <CalendarDays size={14} aria-hidden="true" />
                  {DATE_RANGE_LABELS[dateRangeFilter] || "Filtered"}
                </span>
              </div>

              <Suspense
                fallback={
                  <div className={styles.chartFallback} aria-busy="true">
                    <span className={styles.chartFallbackRing} />
                    <span className="sr-only">Loading chart</span>
                  </div>
                }
              >
                <Expensechart
                  expenses={filteredexpenses}
                  includeCapital={includeCapital}
                />
              </Suspense>
            </div>

            <div className={styles.panel} id="add-expense">
              <div className={styles.panelHeading}>
                <div>
                  <p className={styles.eyebrow}>New entry</p>
                  <h2>Add an expense</h2>
                </div>
              </div>
              <Expenseform
                categories={categories}
                setExpenses={setExpenses}
                showToast={showToast}
              />
            </div>
          </section>

          <section
            id="transactions"
            className={styles.section}
            aria-labelledby="transactions-title"
          >
            <div className={styles.sectionHeading}>
              <p className={styles.eyebrow}>Your activity</p>
              <h2 id="transactions-title">Transactions</h2>
              <p>Search, filter and manage every expense.</p>
            </div>

            <div className={styles.controls} role="search">
              <div className={styles.searchWrap}>
                <Search
                  size={16}
                  className={styles.searchIcon}
                  aria-hidden="true"
                />
                <label htmlFor="expense-search" className="sr-only">
                  Search expenses
                </label>
                <input
                  id="expense-search"
                  name="expenseSearch"
                  className={styles.searchinput}
                  type="search"
                  placeholder="Search expenses"
                  value={searchterm}
                  onChange={(e) => setsearchterm(e.target.value)}
                />
              </div>

              <select
                id="expense-sort"
                name="expenseSort"
                className={styles.sort}
                value={sortoption}
                onChange={(e) => setsortoption(e.target.value)}
                aria-label="Sort expenses"
              >
                <option value="">Default order</option>
                <option value="amountAsc">Amount: low to high</option>
                <option value="amountDesc">Amount: high to low</option>
                <option value="nameAsc">Name: A to Z</option>
                <option value="nameDesc">Name: Z to A</option>
              </select>

              <select
                id="expense-category-filter"
                name="expenseCategoryFilter"
                className={styles.sort}
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                aria-label="Filter expenses by category"
              >
                <option value="All">All categories</option>
                {categories.map((category) => {
                  const categoryName =
                    typeof category === "string" ? category : category.name;
                  const categoryId =
                    typeof category === "string" ? category : category.id;
                  return (
                    <option key={categoryId} value={categoryName}>
                      {categoryName}
                    </option>
                  );
                })}
              </select>

              <select
                id="expense-date-filter"
                name="expenseDateFilter"
                className={styles.sort}
                value={dateRangeFilter}
                onChange={(e) => setDateRangeFilter(e.target.value)}
                aria-label="Filter expenses by date range"
              >
                <option value="all">All time</option>
                <option value="today">Today</option>
                <option value="thisWeek">This week</option>
                <option value="thisMonth">This month</option>
                <option value="last30">Last 30 days</option>
                <option value="thisYear">This year</option>
              </select>
            </div>

            <Expenselist
              expenses={sortedExpenses}
              categories={categories}
              confirmDeleteExpense={confirmDeleteExpense}
              editingId={editingId}
              startEditing={startEditing}
              saveExpense={saveExpense}
              editedName={editedName}
              setEditedName={setEditedName}
              editedAmount={editedAmount}
              setEditedAmount={setEditedAmount}
              editedCategory={editedCategory}
              setEditedCategory={setEditedCategory}
              editedDate={editedDate}
              setEditedDate={setEditedDate}
              expensesLoading={expensesLoading}
              expensesError={expensesError}
              onCancelEdit={() => setEditingId(null)}
              showToast={showToast}
            />
          </section>

          <section
            id="income"
            className={styles.section}
            aria-labelledby="income-title"
          >
            <div className={styles.sectionHeading}>
              <p className={styles.eyebrow}>Your earnings</p>
              <h2 id="income-title">Income</h2>
              <p>Track salary and every other source of money coming in.</p>
            </div>

            <div className={styles.incomeSummaryGrid}>
              <div className={styles.incomeSummaryCard}>
                <span className={styles.statIcon} aria-hidden="true">
                  <Landmark size={16} />
                </span>
                <p>Total income</p>
                <strong>{formatINR(totalIncome)}</strong>
                <span>All-time earnings</span>
              </div>
              <div className={styles.incomeSummaryCard}>
                <span className={styles.statIcon} aria-hidden="true">
                  <CalendarDays size={16} />
                </span>
                <p>This month</p>
                <strong>{formatINR(monthlyIncome)}</strong>
                <span>Earned this month</span>
              </div>
              <div className={styles.incomeSummaryCard}>
                <span className={styles.statIcon} aria-hidden="true">
                  <Layers size={16} />
                </span>
                <p>Entries</p>
                <strong>{incomeTransactionCount}</strong>
                <span>Recorded income transactions</span>
              </div>
            </div>

            <div className={styles.splitGrid}>
              <div className={styles.panel}>
                <div className={styles.panelHeading}>
                  <div>
                    <p className={styles.eyebrow}>New entry</p>
                    <h2>Add income</h2>
                  </div>
                </div>
                <IncomeForm
                  categories={incomeCategories}
                  setIncome={setIncome}
                  showToast={showToast}
                />
              </div>

              <IncomeList
                income={income}
                categories={incomeCategories}
                confirmDeleteIncome={confirmDeleteIncome}
                editingId={incomeEditingId}
                startEditing={startIncomeEditing}
                saveIncome={saveIncome}
                editedName={incomeEditedName}
                setEditedName={setIncomeEditedName}
                editedAmount={incomeEditedAmount}
                setEditedAmount={setIncomeEditedAmount}
                editedCategory={incomeEditedCategory}
                setEditedCategory={setIncomeEditedCategory}
                incomeLoading={incomeLoading}
                incomeError={incomeError}
                onCancelEdit={() => setIncomeEditingId(null)}
                editedDate={incomeEditedDate}
                setEditedDate={setIncomeEditedDate}
              />
            </div>
          </section>

          <footer className={styles.footer}>
            ExpenseFlow · Your finances, organized.
          </footer>
        </main>
      </div>

      <nav className={styles.bottomNav} aria-label="Mobile navigation">
        {NAV_ITEMS.map(({ id, Icon, short, label }) => (
          <a
            key={id}
            href={`#${id}`}
            className={`${styles.bottomLink} ${id === "add-expense" ? styles.bottomAdd : ""} ${
              activeSection === id ? styles.bottomActive : ""
            }`}
            aria-current={activeSection === id ? "location" : undefined}
            aria-label={label}
            onClick={() => handleNavClick(id)}
          >
            <span className={styles.bottomIcon} aria-hidden="true">
              <Icon size={20} />
            </span>
            <span className={styles.bottomLabel}>{short}</span>
          </a>
        ))}
      </nav>

      {confirmDialogElement}
    </div>
  );
}

export default App;
