import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Pencil,
  Trash2,
  Dumbbell,
  LogOut,
  Loader2,
  Search,
  Filter,
  ChevronDown,
  TrendingUp,
  Calendar,
  Activity,
  Weight,
} from "lucide-react";
import { supabase, type Workout } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "@/hooks/use-toast";
import { Toaster } from "@/components/ui/toaster";

const DAYS_OF_WEEK = [
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
  "Domingo",
];

const MUSCLE_GROUPS = [
  "Peito",
  "Costas",
  "Ombros",
  "Bíceps",
  "Tríceps",
  "Antebraço",
  "Abdômen",
  "Glúteos",
  "Quadríceps",
  "Posteriores",
  "Panturrilha",
  "Corpo inteiro",
  "Cardio",
];

const DAY_COLORS: Record<string, string> = {
  "Segunda-feira": "bg-blue-100 text-blue-700 border-blue-200",
  "Terça-feira": "bg-green-100 text-green-700 border-green-200",
  "Quarta-feira": "bg-yellow-100 text-yellow-700 border-yellow-200",
  "Quinta-feira": "bg-orange-100 text-orange-700 border-orange-200",
  "Sexta-feira": "bg-red-100 text-red-700 border-red-200",
  "Sábado": "bg-purple-100 text-purple-700 border-purple-200",
  "Domingo": "bg-pink-100 text-pink-700 border-pink-200",
};

const MUSCLE_COLORS: Record<string, string> = {
  "Peito": "bg-rose-100 text-rose-700",
  "Costas": "bg-sky-100 text-sky-700",
  "Ombros": "bg-amber-100 text-amber-700",
  "Bíceps": "bg-lime-100 text-lime-700",
  "Tríceps": "bg-teal-100 text-teal-700",
  "Antebraço": "bg-cyan-100 text-cyan-700",
  "Abdômen": "bg-orange-100 text-orange-700",
  "Glúteos": "bg-pink-100 text-pink-700",
  "Quadríceps": "bg-violet-100 text-violet-700",
  "Posteriores": "bg-indigo-100 text-indigo-700",
  "Panturrilha": "bg-emerald-100 text-emerald-700",
  "Corpo inteiro": "bg-red-100 text-red-700",
  "Cardio": "bg-blue-100 text-blue-700",
};

interface WorkoutFormState {
  exercise: string;
  muscle_group: string;
  sets: string;
  reps: string;
  weight: string;
  day_of_week: string;
}

interface FormErrors {
  exercise?: string;
  muscle_group?: string;
  sets?: string;
  reps?: string;
  weight?: string;
  day_of_week?: string;
}

const defaultFormState: WorkoutFormState = {
  exercise: "",
  muscle_group: "",
  sets: "3",
  reps: "10",
  weight: "0",
  day_of_week: "",
};

function validateForm(data: WorkoutFormState): FormErrors {
  const errors: FormErrors = {};
  if (!data.exercise || data.exercise.trim().length < 2) {
    errors.exercise = "Nome do exercício deve ter ao menos 2 caracteres";
  }
  if (!data.muscle_group) {
    errors.muscle_group = "Selecione um grupo muscular";
  }
  if (!data.day_of_week) {
    errors.day_of_week = "Selecione um dia da semana";
  }
  const setsNum = parseInt(data.sets);
  if (isNaN(setsNum) || setsNum < 1 || setsNum > 99) {
    errors.sets = "Séries deve ser entre 1 e 99";
  }
  const repsNum = parseInt(data.reps);
  if (isNaN(repsNum) || repsNum < 1 || repsNum > 999) {
    errors.reps = "Repetições deve ser entre 1 e 999";
  }
  const weightNum = parseFloat(data.weight);
  if (isNaN(weightNum) || weightNum < 0) {
    errors.weight = "Carga não pode ser negativa";
  }
  return errors;
}

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [filteredWorkouts, setFilteredWorkouts] = useState<Workout[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingWorkout, setEditingWorkout] = useState<Workout | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterDay, setFilterDay] = useState<string>("all");
  const [filterMuscle, setFilterMuscle] = useState<string>("all");
  const [showFilters, setShowFilters] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [formData, setFormData] = useState<WorkoutFormState>(defaultFormState);
  const [formErrors, setFormErrors] = useState<FormErrors>({});

  const fetchWorkouts = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    const { data, error } = await supabase
      .from("workouts")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      toast({
        variant: "destructive",
        title: "Erro ao carregar treinos",
        description: error.message,
      });
    } else {
      setWorkouts((data as Workout[]) || []);
    }
    setIsLoading(false);
  }, [user]);

  useEffect(() => {
    fetchWorkouts();
  }, [fetchWorkouts]);

  useEffect(() => {
    let filtered = [...workouts];
    if (searchTerm) {
      filtered = filtered.filter(
        (w) =>
          w.exercise.toLowerCase().includes(searchTerm.toLowerCase()) ||
          w.muscle_group.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    if (filterDay !== "all") {
      filtered = filtered.filter((w) => w.day_of_week === filterDay);
    }
    if (filterMuscle !== "all") {
      filtered = filtered.filter((w) => w.muscle_group === filterMuscle);
    }
    setFilteredWorkouts(filtered);
  }, [workouts, searchTerm, filterDay, filterMuscle]);

  function openCreateDialog() {
    setEditingWorkout(null);
    setFormData(defaultFormState);
    setFormErrors({});
    setIsDialogOpen(true);
  }

  function openEditDialog(workout: Workout) {
    setEditingWorkout(workout);
    setFormData({
      exercise: workout.exercise,
      muscle_group: workout.muscle_group,
      sets: workout.sets.toString(),
      reps: workout.reps.toString(),
      weight: workout.weight.toString(),
      day_of_week: workout.day_of_week,
    });
    setFormErrors({});
    setIsDialogOpen(true);
  }

  function handleFormChange(field: keyof WorkoutFormState, value: string) {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errors = validateForm(formData);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    if (!user) return;
    setIsSubmitting(true);

    const payload = {
      exercise: formData.exercise.trim(),
      muscle_group: formData.muscle_group,
      sets: parseInt(formData.sets),
      reps: parseInt(formData.reps),
      weight: parseFloat(formData.weight),
      day_of_week: formData.day_of_week,
    };

    if (editingWorkout) {
      const { data: updated, error } = await supabase
        .from("workouts")
        .update(payload)
        .eq("id", editingWorkout.id)
        .eq("user_id", user.id)
        .select()
        .single();

      if (error) {
        toast({ variant: "destructive", title: "Erro ao atualizar", description: error.message });
      } else {
        setWorkouts((prev) =>
          prev.map((w) => (w.id === editingWorkout.id ? (updated as Workout) : w))
        );
        toast({ title: "Treino atualizado! ✏️", description: `${payload.exercise} foi atualizado.` });
        setIsDialogOpen(false);
      }
    } else {
      const { data: created, error } = await supabase
        .from("workouts")
        .insert({ user_id: user.id, ...payload })
        .select()
        .single();

      if (error) {
        toast({ variant: "destructive", title: "Erro ao criar treino", description: error.message });
      } else {
        setWorkouts((prev) => [(created as Workout), ...prev]);
        toast({ title: "Treino adicionado! 💪", description: `${payload.exercise} foi registrado.` });
        setIsDialogOpen(false);
      }
    }
    setIsSubmitting(false);
  }

  async function handleDelete(id: string) {
    if (!user) return;
    setDeletingId(id);
    const { error } = await supabase
      .from("workouts")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      toast({ variant: "destructive", title: "Erro ao excluir", description: error.message });
    } else {
      setWorkouts((prev) => prev.filter((w) => w.id !== id));
      toast({ title: "Treino removido", description: "O exercício foi excluído." });
    }
    setDeletingId(null);
    setDeleteConfirmId(null);
  }

  async function handleSignOut() {
    await signOut();
    navigate("/login");
  }

  const totalWorkouts = workouts.length;
  const uniqueExercises = new Set(workouts.map((w) => w.exercise)).size;
  const uniqueDays = new Set(workouts.map((w) => w.day_of_week)).size;
  const historyWorkouts = workouts.filter((w) => {
    const createdAt = new Date(w.created_at).getTime();
    return createdAt <= Date.now() - 14 * 24 * 60 * 60 * 1000;
  });
  const [dailyCalories, setDailyCalories] = useState<string>(() => {
    try {
      return localStorage.getItem("dailyCalories") || "";
    } catch {
      return "";
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("dailyCalories", dailyCalories);
    } catch {
      // ignore storage errors
    }
  }, [dailyCalories]);

  const userName = user?.user_metadata?.full_name || user?.email?.split("@")[0] || "Atleta";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-violet-50">
      <Toaster />

      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-violet-100 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-xl flex items-center justify-center shadow">
                <Dumbbell className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900 leading-none">GYMcontrol</h1>
                <p className="text-xs text-gray-500 leading-none mt-0.5">Olá, {userName}! 👋</p>
              </div>
            </div>
            <Button
              variant="ghost"
              onClick={handleSignOut}
              className="text-gray-500 hover:text-red-600 hover:bg-red-50 gap-2"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sair</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card className="border-0 shadow-md bg-gradient-to-br from-violet-500 to-violet-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-violet-200 text-xs font-medium">Total de Exercícios</p>
                  <p className="text-3xl font-bold mt-1">{totalWorkouts}</p>
                </div>
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <Activity className="w-5 h-5" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-md bg-gradient-to-br from-indigo-500 to-indigo-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-indigo-200 text-xs font-medium">Exercícios Únicos</p>
                  <p className="text-3xl font-bold mt-1">{uniqueExercises}</p>
                </div>
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <Dumbbell className="w-5 h-5" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-md bg-gradient-to-br from-sky-500 to-sky-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sky-200 text-xs font-medium">Dias Ativos</p>
                  <p className="text-3xl font-bold mt-1">{uniqueDays}</p>
                </div>
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <Calendar className="w-5 h-5" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-md bg-gradient-to-br from-emerald-500 to-emerald-600 text-white">
            <CardContent className="p-4">
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-emerald-200 text-xs font-medium">Calorias Consumidas</p>
                    <p className="text-3xl font-bold mt-1">{dailyCalories !== "" ? `${Number(dailyCalories).toLocaleString("pt-BR")} kcal` : "—"}</p>
                  </div>
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                    <Weight className="w-5 h-5" />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    min="0"
                    value={dailyCalories}
                    onChange={(e) => setDailyCalories(e.target.value)}
                    placeholder="2200"
                    className="max-w-[110px] bg-transparent border border-white/25 text-white placeholder:text-white/50 focus:border-white/50 focus:ring-white/10"
                  />
                  <span className="text-sm text-white/80">kcal</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Card */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <CardTitle className="text-xl flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-violet-600" />
                  Meus Treinos
                </CardTitle>
                <CardDescription>
                  {filteredWorkouts.length} de {totalWorkouts} exercício{totalWorkouts !== 1 ? "s" : ""}
                </CardDescription>
              </div>
              <Button
                onClick={openCreateDialog}
                className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white shadow-md gap-2 w-full sm:w-auto"
              >
                <Plus className="h-4 w-4" />
                Novo Exercício
              </Button>
            </div>

            {/* Search and Filters */}
            <div className="space-y-3 pt-2">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Buscar exercício ou grupo muscular..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9"
                  />
                </div>
                <Button
                  variant="outline"
                  onClick={() => setShowFilters(!showFilters)}
                  className={`gap-2 border-violet-200 ${showFilters ? "bg-violet-50 text-violet-700" : ""}`}
                >
                  <Filter className="h-4 w-4" />
                  <span className="hidden sm:inline">Filtrar</span>
                  <ChevronDown className={`h-3 w-3 transition-transform ${showFilters ? "rotate-180" : ""}`} />
                </Button>
              </div>

              {showFilters && (
                <div className="flex flex-col sm:flex-row gap-3 p-3 bg-white border border-violet-100 sm:rounded-lg">
                  <Select value={filterDay} onValueChange={setFilterDay}>
                    <SelectTrigger className="flex-1 bg-white">
                      <SelectValue placeholder="Filtrar por dia" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                      <SelectItem value="all">Todos os dias</SelectItem>
                      {DAYS_OF_WEEK.map((day) => (
                        <SelectItem key={day} value={day}>{day}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={filterMuscle} onValueChange={setFilterMuscle}>
                    <SelectTrigger className="flex-1 bg-white">
                      <SelectValue placeholder="Filtrar por músculo" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                      <SelectItem value="all">Todos os músculos</SelectItem>
                      {MUSCLE_GROUPS.map((mg) => (
                        <SelectItem key={mg} value={mg}>{mg}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {(filterDay !== "all" || filterMuscle !== "all" || searchTerm) && (
                    <Button
                      variant="ghost"
                      onClick={() => { setFilterDay("all"); setFilterMuscle("all"); setSearchTerm(""); }}
                      className="text-gray-500 hover:text-red-500"
                    >
                      Limpar
                    </Button>
                  )}
                </div>
              )}
            </div>
          </CardHeader>

          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex items-center justify-center py-16">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-10 h-10 border-4 border-violet-600 border-t-transparent rounded-full animate-spin" />
                  <p className="text-gray-500 text-sm">Carregando treinos...</p>
                </div>
              </div>
            ) : filteredWorkouts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 px-4">
                <div className="w-20 h-20 bg-violet-100 rounded-full flex items-center justify-center mb-4">
                  <Dumbbell className="w-10 h-10 text-violet-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-700 mb-1">
                  {workouts.length === 0 ? "Nenhum treino registrado" : "Nenhum resultado encontrado"}
                </h3>
                <p className="text-gray-400 text-sm text-center max-w-xs mb-4">
                  {workouts.length === 0
                    ? "Adicione seu primeiro exercício clicando no botão acima."
                    : "Tente ajustar os filtros ou a busca."}
                </p>
                {/** Only a single add button is present in the header; removed duplicate here */}
              </div>
            ) : (
              <>
                {/* Desktop Table */}
                <div className="hidden md:block">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gray-50/80 hover:bg-gray-50/80">
                        <TableHead className="font-semibold text-gray-700 pl-6">Exercício</TableHead>
                        <TableHead className="font-semibold text-gray-700">Grupo Muscular</TableHead>
                        <TableHead className="font-semibold text-gray-700 text-center">Séries</TableHead>
                        <TableHead className="font-semibold text-gray-700 text-center">Reps</TableHead>
                        <TableHead className="font-semibold text-gray-700 text-center">Carga (kg)</TableHead>
                        <TableHead className="font-semibold text-gray-700">Dia</TableHead>
                        <TableHead className="font-semibold text-gray-700 text-right pr-6">Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredWorkouts.map((workout) => (
                        <TableRow key={workout.id} className="group">
                          <TableCell className="pl-6">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 bg-violet-100 rounded-lg flex items-center justify-center shrink-0">
                                <Dumbbell className="w-4 h-4 text-violet-600" />
                              </div>
                              <span className="font-medium text-gray-900">{workout.exercise}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${MUSCLE_COLORS[workout.muscle_group] || "bg-gray-100 text-gray-700"}`}>
                              {workout.muscle_group}
                            </span>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="font-semibold text-gray-700">{workout.sets}</span>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="font-semibold text-gray-700">{workout.reps}</span>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="font-semibold text-gray-700">
                              {workout.weight > 0 ? `${workout.weight}` : "—"}
                            </span>
                          </TableCell>
                          <TableCell>
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${DAY_COLORS[workout.day_of_week] || "bg-gray-100 text-gray-700"}`}>
                              {workout.day_of_week.replace("-feira", "")}
                            </span>
                          </TableCell>
                          <TableCell className="text-right pr-6">
                            <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => openEditDialog(workout)}
                                className="h-8 w-8 hover:bg-violet-50 hover:text-violet-600"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setDeleteConfirmId(workout.id)}
                                disabled={deletingId === workout.id}
                                className="h-8 w-8 hover:bg-red-50 hover:text-red-600"
                              >
                                {deletingId === workout.id ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Trash2 className="h-3.5 w-3.5" />
                                )}
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Mobile Cards */}
                <div className="md:hidden divide-y divide-gray-100">
                  {filteredWorkouts.map((workout) => (
                    <div key={workout.id} className="p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 bg-violet-100 rounded-xl flex items-center justify-center shrink-0">
                            <Dumbbell className="w-5 h-5 text-violet-600" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-gray-900 truncate">{workout.exercise}</p>
                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${MUSCLE_COLORS[workout.muscle_group] || "bg-gray-100 text-gray-700"}`}>
                                {workout.muscle_group}
                              </span>
                              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${DAY_COLORS[workout.day_of_week] || "bg-gray-100 text-gray-700"}`}>
                                {workout.day_of_week}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditDialog(workout)}
                            className="h-8 w-8 hover:bg-violet-50 hover:text-violet-600"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeleteConfirmId(workout.id)}
                            disabled={deletingId === workout.id}
                            className="h-8 w-8 hover:bg-red-50 hover:text-red-600"
                          >
                            {deletingId === workout.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="h-3.5 w-3.5" />
                            )}
                          </Button>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 mt-3 pl-13">
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-gray-500">Séries:</span>
                          <span className="text-sm font-semibold text-gray-800">{workout.sets}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-gray-500">Reps:</span>
                          <span className="text-sm font-semibold text-gray-800">{workout.reps}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-gray-500">Carga:</span>
                          <span className="text-sm font-semibold text-gray-800">
                            {workout.weight > 0 ? `${workout.weight}kg` : "—"}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg mt-8">
          <CardHeader>
            <CardTitle className="text-lg">Configurações</CardTitle>
            <CardDescription>Opções rápidas para ajustar filtros, nutrição e conta.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <Button
                variant="outline"
                onClick={() => {
                  setSearchTerm("");
                  setFilterDay("all");
                  setFilterMuscle("all");
                  toast({ title: "Filtros limpos", description: "Busca e filtros restaurados." });
                }}
              >
                Limpar filtros
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setDailyCalories("");
                  toast({ title: "Calorias resetadas", description: "O valor diário foi limpo." });
                }}
              >
                Resetar calorias
              </Button>
              <Button
                variant="destructive"
                onClick={handleSignOut}
              >
                Sair da conta
              </Button>
            </div>
            <div className="rounded-2xl border border-violet-100 bg-violet-50 p-4 text-sm text-gray-700">
              <p className="font-semibold text-violet-700">Dica:</p>
              <p>Use os controles do dashboard para organizar seus treinos, filtros e nutrição.</p>
            </div>
          </CardContent>
        </Card>

        <section className="mt-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Histórico de treinos antigos</h2>
              <p className="text-sm text-gray-500 mt-1">Aqui ficam os treinos com mais de 14 dias.</p>
            </div>
            <span className="text-sm text-gray-500">{historyWorkouts.length} treino{historyWorkouts.length === 1 ? "" : "s"}</span>
          </div>

          {historyWorkouts.length === 0 ? (
            <div className="rounded-3xl border border-violet-100 bg-white p-6 text-center text-sm text-gray-500">
              Nenhum treino antigo encontrado. Seus treinos mais antigos aparecerão aqui automaticamente após 14 dias.
            </div>
          ) : (
            <div className="grid gap-4">
              {historyWorkouts.map((workout) => (
                <Card key={workout.id} className="border border-slate-200 shadow-sm">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm text-gray-500">{new Date(workout.created_at).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" })}</p>
                        <h3 className="text-lg font-semibold text-gray-900">{workout.exercise}</h3>
                        <p className="text-sm text-gray-600">{workout.muscle_group} • {workout.day_of_week}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-500">Carga</p>
                        <p className="text-lg font-semibold text-gray-900">{workout.weight > 0 ? `${workout.weight} kg` : "—"}</p>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2 text-sm text-gray-700">
                      <span className="rounded-2xl bg-slate-100 px-3 py-1">{workout.sets} séries</span>
                      <span className="rounded-2xl bg-slate-100 px-3 py-1">{workout.reps} repetições</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Create / Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto bg-white border border-violet-100 sm:rounded-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="w-8 h-8 bg-violet-100 rounded-lg flex items-center justify-center">
                {editingWorkout ? (
                  <Pencil className="w-4 h-4 text-violet-600" />
                ) : (
                  <Plus className="w-4 h-4 text-violet-600" />
                )}
              </div>
              {editingWorkout ? "Editar Exercício" : "Novo Exercício"}
            </DialogTitle>
            <DialogDescription>
              {editingWorkout
                ? "Atualize as informações do exercício abaixo."
                : "Preencha os campos para registrar um novo exercício."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Exercise Name */}
            <div className="space-y-2">
              <Label htmlFor="exercise">Exercício *</Label>
              <Input
                id="exercise"
                value={formData.exercise}
                onChange={(e) => handleFormChange("exercise", e.target.value)}
                placeholder="Ex: Supino Reto, Agachamento..."
                className={formErrors.exercise ? "border-red-500" : ""}
              />
              {formErrors.exercise && (
                <p className="text-xs text-red-500">{formErrors.exercise}</p>
              )}
            </div>

            {/* Muscle Group + Day */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Grupo Muscular *</Label>
                <Select
                  value={formData.muscle_group}
                  onValueChange={(v) => handleFormChange("muscle_group", v)}
                >
                  <SelectTrigger className={formErrors.muscle_group ? "border-red-500" : ""}>
                    <SelectValue placeholder="Selecione..." />
                  </SelectTrigger>
                  <SelectContent>
                    {MUSCLE_GROUPS.map((mg) => (
                      <SelectItem key={mg} value={mg}>{mg}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {formErrors.muscle_group && (
                  <p className="text-xs text-red-500">{formErrors.muscle_group}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Dia da Semana *</Label>
                <Select
                  value={formData.day_of_week}
                  onValueChange={(v) => handleFormChange("day_of_week", v)}
                >
                  <SelectTrigger className={formErrors.day_of_week ? "border-red-500" : ""}>
                    <SelectValue placeholder="Selecione..." />
                  </SelectTrigger>
                  <SelectContent>
                    {DAYS_OF_WEEK.map((day) => (
                      <SelectItem key={day} value={day}>{day}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {formErrors.day_of_week && (
                  <p className="text-xs text-red-500">{formErrors.day_of_week}</p>
                )}
              </div>
            </div>

            {/* Sets + Reps + Weight */}
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="sets">Séries *</Label>
                <Input
                  id="sets"
                  type="number"
                  min="1"
                  max="99"
                  value={formData.sets}
                  onChange={(e) => handleFormChange("sets", e.target.value)}
                  className={`text-center ${formErrors.sets ? "border-red-500" : ""}`}
                />
                {formErrors.sets && (
                  <p className="text-xs text-red-500">{formErrors.sets}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="reps">Repetições *</Label>
                <Input
                  id="reps"
                  type="number"
                  min="1"
                  max="999"
                  value={formData.reps}
                  onChange={(e) => handleFormChange("reps", e.target.value)}
                  className={`text-center ${formErrors.reps ? "border-red-500" : ""}`}
                />
                {formErrors.reps && (
                  <p className="text-xs text-red-500">{formErrors.reps}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="weight">Carga (kg)</Label>
                <Input
                  id="weight"
                  type="number"
                  min="0"
                  step="0.5"
                  value={formData.weight}
                  onChange={(e) => handleFormChange("weight", e.target.value)}
                  className={`text-center ${formErrors.weight ? "border-red-500" : ""}`}
                />
                {formErrors.weight && (
                  <p className="text-xs text-red-500">{formErrors.weight}</p>
                )}
              </div>
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
                disabled={isSubmitting}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {editingWorkout ? "Salvando..." : "Criando..."}
                  </>
                ) : (
                  editingWorkout ? "Salvar Alterações" : "Adicionar Exercício"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteConfirmId} onOpenChange={() => setDeleteConfirmId(null)}>
        <DialogContent className="sm:max-w-sm bg-white/95 border border-red-200 sm:rounded-lg">
            <DialogHeader className="bg-red-50/80 p-4 rounded-t-lg">
              <DialogTitle className="flex items-center gap-2 text-red-700 font-semibold">
                <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                  <Trash2 className="w-4 h-4 text-red-600" />
                </div>
                Excluir Exercício
              </DialogTitle>
              <DialogDescription className="text-red-700/90">
                Tem certeza que deseja excluir este exercício? Esta ação não pode ser desfeita.
              </DialogDescription>
            </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteConfirmId(null)}
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteConfirmId && handleDelete(deleteConfirmId)}
              disabled={!!deletingId}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {deletingId ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Excluindo...</>
              ) : (
                "Excluir"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
