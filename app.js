const LABOR_RULES = {
    currentDate: "2026-04-22",
    minimumWage: 1750905,
    transportAllowance: 249095,
    healthEmployerRate: 0.085,
    pensionEmployerRate: 0.12,
    arlClassOneRate: 0.00522,
    compensationBoxRate: 0.04,
    senaRate: 0.02,
    icbfRate: 0.03,
    severanceRate: 1 / 12,
    severanceInterestRate: 0.12 / 12,
    bonusRate: 1 / 12,
    vacationRate: 1 / 24,
}

const form = document.getElementById("cost-form")
const contractTypeInput = document.getElementById("tipoContrato")
const fixedContractFields = document.getElementById("fixed-contract-fields")
const dismissalInput = document.getElementById("fueDespedido")
const settlementFields = document.getElementById("liquidacion-fields")
const settlementSection = document.getElementById("liquidacionResultado")
const errorMessage = document.getElementById("mensajeError")

const resultNodes = {
    totalCost: document.getElementById("costoTotal"),
    salary: document.getElementById("resultadoSalario"),
    transport: document.getElementById("resultadoAuxilio"),
    contributions: document.getElementById("resultadoAportes"),
    benefits: document.getElementById("resultadoPrestaciones"),
    severance: document.getElementById("resultadoCesantias"),
    severanceInterest: document.getElementById("resultadoIntereses"),
    bonus: document.getElementById("resultadoPrima"),
    vacation: document.getElementById("resultadoVacaciones"),
    compensation: document.getElementById("resultadoIndemnizacion"),
    settlementTotal: document.getElementById("resultadoLiquidacionTotal"),
    employerHealth: document.getElementById("detalleSalud"),
    employerPension: document.getElementById("detallePension"),
    employerArl: document.getElementById("detalleArl"),
    employerCompensationBox: document.getElementById("detalleCaja"),
    employerParafiscales: document.getElementById("detalleParafiscales"),
    monthlySeverance: document.getElementById("detalleCesantiasMensuales"),
    monthlySeveranceInterest: document.getElementById("detalleInteresesMensuales"),
    monthlyBonus: document.getElementById("detallePrimaMensual"),
    monthlyVacation: document.getElementById("detalleVacacionesMensuales"),
    grossPay: document.getElementById("detalleDevengado"),
    employeeHealthDiscount: document.getElementById("detalleDescuentoSalud"),
    employeePensionDiscount: document.getElementById("detalleDescuentoPension"),
    employeeNetPay: document.getElementById("detalleNeto"),
    monthlyComparison: document.getElementById("comparativoMensual"),
    annualComparison: document.getElementById("comparativoAnual"),
    monthlyNetComparison: document.getElementById("comparativoNetoMensual"),
    annualNetComparison: document.getElementById("comparativoNetoAnual"),
}

function formatCurrency(value) {
    return new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        maximumFractionDigits: 0,
    }).format(value)
}

function getMonthlyTransportAllowance(salary) {
    const twoMinimumWages = LABOR_RULES.minimumWage * 2
    return salary <= twoMinimumWages ? LABOR_RULES.transportAllowance : 0
}

function calculateEmployerContributions(salary, includeParafiscales) {
    const health = salary * LABOR_RULES.healthEmployerRate
    const pension = salary * LABOR_RULES.pensionEmployerRate
    const arl = salary * LABOR_RULES.arlClassOneRate
    const compensationBox = salary * LABOR_RULES.compensationBoxRate
    const parafiscales = includeParafiscales
        ? salary * (LABOR_RULES.senaRate + LABOR_RULES.icbfRate)
        : 0

    return {
        health,
        pension,
        arl,
        compensationBox,
        parafiscales,
        total: health + pension + arl + compensationBox + parafiscales,
    }
}

function calculateEmployeeNetPay(salary, transportAllowance) {
    const healthDiscount = salary * 0.04
    const pensionDiscount = salary * 0.04
    const grossPay = salary + transportAllowance
    const netPay = grossPay - healthDiscount - pensionDiscount

    return {
        grossPay,
        healthDiscount,
        pensionDiscount,
        netPay,
    }
}

function calculateProratedBenefits(salary, transportAllowance) {
    const salaryBase = salary + transportAllowance
    const severance = salaryBase * LABOR_RULES.severanceRate
    const severanceInterest = severance * 0.12
    const bonus = salaryBase * LABOR_RULES.bonusRate
    const vacation = salary * LABOR_RULES.vacationRate

    return {
        severance,
        severanceInterest,
        bonus,
        vacation,
        total: severance + severanceInterest + bonus + vacation,
    }
}

function calculateWorkedDays(monthsWorked, extraDays) {
    return monthsWorked * 30 + extraDays
}

function calculateSettlement(salary, transportAllowance, monthsWorked, extraDays, contractType, pendingMonthsFixedTerm, pendingVacationDays) {
    const workedDays = calculateWorkedDays(monthsWorked, extraDays)
    const salaryBase = salary + transportAllowance
    const severance = (salaryBase * workedDays) / 360
    const severanceInterest = (severance * 0.12 * workedDays) / 360
    const bonus = (salaryBase * workedDays) / 360

    const accruedVacation = (salary * workedDays) / 720
    const pendingVacationValue = (salary * pendingVacationDays) / 30
    const vacation = Math.max(accruedVacation, pendingVacationValue)

    const compensation = calculateDismissalCompensation(
        salary,
        monthsWorked,
        extraDays,
        contractType,
        pendingMonthsFixedTerm
    )

    return {
        severance,
        severanceInterest,
        bonus,
        vacation,
        compensation,
        total: severance + severanceInterest + bonus + vacation + compensation,
    }
}

function calculateDismissalCompensation(salary, monthsWorked, extraDays, contractType, pendingMonthsFixedTerm) {
    const dailySalary = salary / 30

    if (contractType === "fijo") {
        const pendingDays = pendingMonthsFixedTerm * 30
        return Math.max(dailySalary * 15, dailySalary * pendingDays)
    }

    const workedYears = monthsWorked / 12
    const extraYearFraction = extraDays / 360
    const totalWorkedYears = workedYears + extraYearFraction
    const additionalYears = Math.max(totalWorkedYears - 1, 0)
    const tenMinimumWages = LABOR_RULES.minimumWage * 10

    if (salary < tenMinimumWages) {
        return dailySalary * (30 + additionalYears * 20)
    }

    return dailySalary * (20 + additionalYears * 15)
}

function updateVisibility() {
    fixedContractFields.classList.toggle(
        "hidden",
        contractTypeInput.value !== "fijo"
    )
    settlementFields.classList.toggle("hidden", !dismissalInput.checked)
    settlementSection.classList.toggle("hidden", !dismissalInput.checked)
}

function setResultValue(node, value) {
    node.textContent = formatCurrency(value)
}

function clearError() {
    errorMessage.textContent = ""
    errorMessage.classList.add("hidden")
}

function showError(message) {
    errorMessage.textContent = message
    errorMessage.classList.remove("hidden")
}

function handleCalculation(event) {
    event.preventDefault()
    clearError()

    const formData = new FormData(form)
    const salary = Number(formData.get("salario"))
    const monthsWorked = Number(formData.get("mesesTrabajados"))
    const extraDays = Number(formData.get("diasAdicionales"))
    const contractType = formData.get("tipoContrato")
    const pendingMonthsFixedTerm = Number(formData.get("mesesRestantes"))
    const pendingVacationDays = Number(formData.get("diasPendientesVacaciones"))
    const includeParafiscales = formData.get("incluyeParafiscales") === "on"
    const wasDismissed = formData.get("fueDespedido") === "on"

    if (salary <= 0) {
        showError("Ingresa un salario mensual valido para calcular el costo.")
        return
    }

    if (monthsWorked < 0 || extraDays < 0 || extraDays > 29) {
        showError("Revisa el tiempo trabajado. Los dias adicionales deben estar entre 0 y 29.")
        return
    }

    if (contractType === "fijo" && pendingMonthsFixedTerm < 0) {
        showError("Los meses pendientes del contrato no pueden ser negativos.")
        return
    }

    const transportAllowance = getMonthlyTransportAllowance(salary)
    const employerContributions = calculateEmployerContributions(
        salary,
        includeParafiscales
    )
    const proratedBenefits = calculateProratedBenefits(
        salary,
        transportAllowance
    )
    const totalMonthlyCost =
        salary +
        transportAllowance +
        employerContributions.total +
        proratedBenefits.total

    setResultValue(resultNodes.totalCost, totalMonthlyCost)
    setResultValue(resultNodes.salary, salary)
    setResultValue(resultNodes.transport, transportAllowance)
    setResultValue(resultNodes.contributions, employerContributions.total)
    setResultValue(resultNodes.benefits, proratedBenefits.total)

    const employeeNetPay = calculateEmployeeNetPay(salary, transportAllowance)
    const annualCost = totalMonthlyCost * 12
    const annualNetPay = employeeNetPay.netPay * 12

    setResultValue(resultNodes.employerHealth, employerContributions.health)
    setResultValue(resultNodes.employerPension, employerContributions.pension)
    setResultValue(resultNodes.employerArl, employerContributions.arl)
    setResultValue(resultNodes.employerCompensationBox, employerContributions.compensationBox)
    setResultValue(resultNodes.employerParafiscales, employerContributions.parafiscales)
    setResultValue(resultNodes.monthlySeverance, proratedBenefits.severance)
    setResultValue(resultNodes.monthlySeveranceInterest, proratedBenefits.severanceInterest)
    setResultValue(resultNodes.monthlyBonus, proratedBenefits.bonus)
    setResultValue(resultNodes.monthlyVacation, proratedBenefits.vacation)
    setResultValue(resultNodes.grossPay, employeeNetPay.grossPay)
    setResultValue(resultNodes.employeeHealthDiscount, employeeNetPay.healthDiscount)
    setResultValue(resultNodes.employeePensionDiscount, employeeNetPay.pensionDiscount)
    setResultValue(resultNodes.employeeNetPay, employeeNetPay.netPay)
    setResultValue(resultNodes.monthlyComparison, totalMonthlyCost)
    setResultValue(resultNodes.annualComparison, annualCost)
    setResultValue(resultNodes.monthlyNetComparison, employeeNetPay.netPay)
    setResultValue(resultNodes.annualNetComparison, annualNetPay)

    if (!wasDismissed) {
        settlementSection.classList.add("hidden")
        return
    }

    const settlement = calculateSettlement(
        salary,
        transportAllowance,
        monthsWorked,
        extraDays,
        contractType,
        pendingMonthsFixedTerm,
        pendingVacationDays
    )

    settlementSection.classList.remove("hidden")
    setResultValue(resultNodes.severance, settlement.severance)
    setResultValue(resultNodes.severanceInterest, settlement.severanceInterest)
    setResultValue(resultNodes.bonus, settlement.bonus)
    setResultValue(resultNodes.vacation, settlement.vacation)
    setResultValue(resultNodes.compensation, settlement.compensation)
    setResultValue(resultNodes.settlementTotal, settlement.total)
}

contractTypeInput.addEventListener("change", updateVisibility)
dismissalInput.addEventListener("change", updateVisibility)
form.addEventListener("submit", handleCalculation)

updateVisibility()
