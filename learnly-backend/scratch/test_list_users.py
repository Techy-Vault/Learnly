from app.database import supabase
try:
    users = supabase.auth.admin.list_users()
    print(f"Type: {type(users)}")
    print(f"Count: {len(users)}")
    if len(users) > 0:
        u = users[0]
        print(f"User type: {type(u)}")
        print(f"User dir: {dir(u)}")
        # Check if it has email attribute or if it is a dict
        if isinstance(u, dict):
            print(f"User keys: {u.keys()}")
            print(f"Email: {u.get('email')}")
        else:
            print(f"Email: {getattr(u, 'email', 'No email attr')}")
except Exception as e:
    print(f"Error: {e}")
