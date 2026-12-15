import { useEffect, useMemo, useState } from 'react'
import * as expenseApi from '../../api/expenses'
import { getErrorMessage } from '../../api/client'
import { useAppSelector } from '../../store/hooks'
import { selectAuth } from '../../store/slices/authSlice'
import { formatMoney } from '../../utils/format'
import Alert from '../ui/Alert'
import Button from '../ui/Button'
import EmptyState from '../ui/EmptyState'
import Input from '../ui/Input'
import Select from '../ui/Select'
import Spinner from '../ui/Spinner'
import Textarea from '../ui/Textarea'

const CATEGORIES = [
  'ACCOMMODATION',
  'TRANSPORT',
  'FOOD',
  'ACTIVITIES',
  'SHOPPING',
  'OTHER',
]

export default function ExpensesPanel({ tripId, members, canEdit }) {
  const { email } = useAppSelector(selectAuth)
  const [balances, setBalances] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [expenseForm, setExpenseForm] = useState({
    title: '',
    description: '',
    category: 'FOOD',
    amount: '',
    expenseDate: new Date().toISOString().slice(0, 10),
  })
  const [selectedMembers, setSelectedMembers] = useState([])
  const [settlementForm, setSettlementForm] = useState({
    payeeId: '',
    amount: '',
    note: '',
  })

  const currentMember = useMemo(
    () => members.find((member) => member.email === email),
    [members, email],
  )

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await expenseApi.getBalances(tripId)
      setBalances(data || [])
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load balances'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [tripId])

  useEffect(() => {
    setSelectedMembers(members.map((member) => member.userId))
  }, [members])

  const toggleMember = (userId) => {
    setSelectedMembers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId],
    )
  }

  const createExpense = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    const amount = Number(expenseForm.amount)
    if (!selectedMembers.length) {
      setError('Select at least one member to split with')
      return
    }
    const share = Number((amount / selectedMembers.length).toFixed(2))
    let allocated = 0
    const splits = selectedMembers.map((userId, index) => {
      if (index === selectedMembers.length - 1) {
        return { userId, shareAmount: Number((amount - allocated).toFixed(2)) }
      }
      allocated += share
      return { userId, shareAmount: share }
    })

    try {
      await expenseApi.createExpense(tripId, {
        title: expenseForm.title.trim(),
        description: expenseForm.description.trim() || null,
        category: expenseForm.category,
        amount,
        expenseDate: expenseForm.expenseDate,
        splits,
      })
      setSuccess('Expense added')
      setExpenseForm((prev) => ({
        ...prev,
        title: '',
        description: '',
        amount: '',
      }))
      await load()
    } catch (err) {
      setError(getErrorMessage(err, 'Could not create expense'))
    }
  }

  const createSettlement = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    try {
      await expenseApi.createSettlement(tripId, {
        payeeId: Number(settlementForm.payeeId),
        amount: Number(settlementForm.amount),
        note: settlementForm.note.trim() || null,
      })
      setSuccess('Settlement recorded')
      setSettlementForm({ payeeId: '', amount: '', note: '' })
      await load()
    } catch (err) {
      setError(getErrorMessage(err, 'Could not record settlement'))
    }
  }

  if (loading) return <Spinner label="Loading balances…" />

  return (
    <div className="space-y-6">
      <Alert type="error">{error}</Alert>
      <Alert type="success">{success}</Alert>

      <section className="myview-card">
        <h3 className="text-lg font-semibold text-ink">Balances</h3>
        <p className="mt-1 text-sm text-muted">
          Positive means they are owed money. Negative means they owe.
        </p>
        {balances.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              title="No balances yet"
              description="Add a shared expense to start tracking who paid and who owes."
            />
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-line text-muted">
                <tr>
                  <th className="py-2 pr-4 font-medium">Member</th>
                  <th className="py-2 pr-4 font-medium">Paid</th>
                  <th className="py-2 pr-4 font-medium">Share</th>
                  <th className="py-2 pr-4 font-medium">Settled</th>
                  <th className="py-2 font-medium">Net</th>
                </tr>
              </thead>
              <tbody>
                {balances.map((row) => (
                  <tr key={row.userId} className="border-b border-line/70">
                    <td className="py-3 pr-4 font-medium text-ink">{row.fullName}</td>
                    <td className="py-3 pr-4">{formatMoney(row.totalPaid)}</td>
                    <td className="py-3 pr-4">{formatMoney(row.totalShare)}</td>
                    <td className="py-3 pr-4">
                      {formatMoney(
                        Number(row.settlementSent || 0) - Number(row.settlementReceived || 0),
                      )}
                    </td>
                    <td className={`py-3 font-semibold ${Number(row.netBalance) >= 0 ? 'text-success' : 'text-danger'}`}>
                      {formatMoney(row.netBalance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {canEdit && (
        <div className="grid gap-6 lg:grid-cols-2">
          <form onSubmit={createExpense} className="myview-card space-y-4">
            <div>
              <h3 className="font-semibold text-ink">Add expense</h3>
              <p className="mt-1 text-sm text-muted">
                You are marked as the payer{currentMember ? ` (${currentMember.fullName})` : ''}.
              </p>
            </div>
            <Input
              label="Title"
              required
              maxLength={150}
              value={expenseForm.title}
              onChange={(event) => setExpenseForm((prev) => ({ ...prev, title: event.target.value }))}
            />
            <Textarea
              label="Description"
              maxLength={1500}
              value={expenseForm.description}
              onChange={(event) => setExpenseForm((prev) => ({ ...prev, description: event.target.value }))}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label="Category"
                value={expenseForm.category}
                onChange={(event) => setExpenseForm((prev) => ({ ...prev, category: event.target.value }))}
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </Select>
              <Input
                label="Amount (₹)"
                type="number"
                min="0.01"
                step="0.01"
                required
                value={expenseForm.amount}
                onChange={(event) => setExpenseForm((prev) => ({ ...prev, amount: event.target.value }))}
              />
            </div>
            <Input
              label="Date"
              type="date"
              required
              value={expenseForm.expenseDate}
              onChange={(event) => setExpenseForm((prev) => ({ ...prev, expenseDate: event.target.value }))}
            />
            <div>
              <p className="mb-2 text-sm font-medium text-ink-soft">Split equally among</p>
              <div className="space-y-2">
                {members.map((member) => (
                  <label key={member.userId} className="flex items-center gap-2 text-sm text-ink">
                    <input
                      type="checkbox"
                      checked={selectedMembers.includes(member.userId)}
                      onChange={() => toggleMember(member.userId)}
                    />
                    {member.fullName}
                  </label>
                ))}
              </div>
            </div>
            <Button type="submit">Add expense</Button>
          </form>

          <form onSubmit={createSettlement} className="myview-card space-y-4">
            <div>
              <h3 className="font-semibold text-ink">Record settlement</h3>
              <p className="mt-1 text-sm text-muted">
                Log a payment you made to another member.
              </p>
            </div>
            <Select
              label="Paid to"
              required
              value={settlementForm.payeeId}
              onChange={(event) => setSettlementForm((prev) => ({ ...prev, payeeId: event.target.value }))}
            >
              <option value="">Select member</option>
              {members
                .filter((member) => member.email !== email)
                .map((member) => (
                  <option key={member.userId} value={member.userId}>
                    {member.fullName}
                  </option>
                ))}
            </Select>
            <Input
              label="Amount (₹)"
              type="number"
              min="0.01"
              step="0.01"
              required
              value={settlementForm.amount}
              onChange={(event) => setSettlementForm((prev) => ({ ...prev, amount: event.target.value }))}
            />
            <Textarea
              label="Note"
              maxLength={500}
              value={settlementForm.note}
              onChange={(event) => setSettlementForm((prev) => ({ ...prev, note: event.target.value }))}
            />
            <Button type="submit">Save settlement</Button>
          </form>
        </div>
      )}
    </div>
  )
}
