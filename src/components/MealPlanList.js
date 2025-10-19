function MealPlanList({ plans, onSelectActive }) {
  return (
    <div>
      <h3>All Meal Plans</h3>
      {plans.length === 0 ? (
        <p>No meal plans yet.</p>
      ) : (
        plans.map(plan => (
          <div
            key={plan.id}
            style={{
              marginBottom: "1em",
              border: "1px solid #ccc",
              padding: "1em",
              background: plan.active ? "#e8ffee" : "#fff"
            }}
          >
            <strong>{plan.name}</strong> &nbsp;
            <span>Estimated cost: ${plan.cost ? plan.cost.toFixed(2) : 0}</span>
            <button
              style={{ marginLeft: "1em" }}
              onClick={() => onSelectActive(plan.id)}
            >
              {plan.active ? "Active" : "Set Active"}
            </button>
            <table>
              <tbody>
                {plan.menu &&
                  Object.entries(plan.menu).map(([day, meals]) => (
                    <tr key={day}>
                      <td><b>{day}</b></td>
                      <td>{meals.join(", ")}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        ))
      )}
    </div>
  );
}

export default MealPlanList;
